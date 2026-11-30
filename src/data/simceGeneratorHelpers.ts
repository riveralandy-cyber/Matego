import {
  DifficultyLevel,
  SimceGradeLevel,
  ThematicAxis,
} from '../types';
import type { SimceBankQuestion } from './simceQuestionBank';

export interface Rng {
  next: () => number;
  int: (min: number, max: number) => number;
  choice: <T>(arr: readonly T[]) => T;
  shuffle: <T>(arr: readonly T[]) => T[];
}

export function createMulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRng(seed?: number): Rng {
  const next = seed !== undefined ? createMulberry32(seed) : Math.random;
  const int = (min: number, max: number) => Math.floor(next() * (max - min + 1)) + min;
  const choice = <T>(arr: readonly T[]): T => arr[Math.floor(next() * arr.length)];
  const shuffle = <T>(arr: readonly T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  return { next, int, choice, shuffle };
}

export const NAMES = [
  'Camila', 'Tomás', 'Florencia', 'Diego', 'Martina', 'Benjamín',
  'Sofía', 'Lucas', 'Javiera', 'Vicente', 'Isidora', 'Agustín',
  'Catalina', 'Mateo', 'Emilia', 'Joaquín', 'Valentina', 'Matías',
  'Antonia', 'Sebastián', 'Renata', 'Gabriel', 'Maite', 'Alonso',
];

export function fmtCLP(n: number): string {
  return '$' + Math.round(n).toLocaleString('es-CL').replace(/\./g, ' ');
}

export function fmtInt(n: number): string {
  const absStr = Math.abs(Math.round(n)).toString();
  const formatted = absStr.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return n < 0 ? `−${formatted}` : formatted;
}

export function fmtDec(n: number, decimals = 2): string {
  const rounded = Number(n.toFixed(decimals));
  return rounded.toString().replace('.', ',');
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

export function buildOptions(
  correct: string,
  candidates: string[],
  rng: Rng,
  fallbackGen?: (idx: number) => string
): string[] {
  const uniqueDistractors: string[] = [];
  for (const c of candidates) {
    if (c && c !== correct && !uniqueDistractors.includes(c)) {
      uniqueDistractors.push(c);
    }
  }
  let guard = 1;
  while (uniqueDistractors.length < 3 && guard < 40) {
    const fallback = fallbackGen ? fallbackGen(guard) : `${correct} (${guard})`;
    if (fallback !== correct && !uniqueDistractors.includes(fallback)) {
      uniqueDistractors.push(fallback);
    }
    guard++;
  }
  return rng.shuffle([correct, ...uniqueDistractors.slice(0, 3)]);
}

export function numericOptions(
  correctVal: number,
  offsets: number[],
  formatter: (v: number) => string,
  rng: Rng,
  allowNegative = false
): { options: string[]; correctAnswer: string } {
  const correct = formatter(correctVal);
  const candidates = offsets
    .map(o => correctVal + o)
    .filter(v => allowNegative || v >= 0)
    .map(formatter);
  const options = buildOptions(correct, candidates, rng, idx =>
    formatter(Math.max(allowNegative ? -9999 : 1, correctVal + idx * 3 + 1))
  );
  return { options, correctAnswer: correct };
}

export type TemplateFn = (rng: Rng, id: string) => SimceBankQuestion;

export interface SimceTemplate {
  key: string;
  grade: SimceGradeLevel;
  axis: ThematicAxis;
  difficulty: DifficultyLevel;
  themeTag?: string;
  build: TemplateFn;
}

export function makeItem(
  base: Omit<SimceBankQuestion, 'isSimce' | 'questionType' | 'categoryLabel'> & {
    categoryLabel?: string;
  }
): SimceBankQuestion {
  return {
    ...base,
    isSimce: true,
    questionType: 'multiple_choice',
    categoryLabel: base.categoryLabel || 'SIMCE · Variación paramétrica',
  };
}
