import { LearningObjective, Question } from '../types';

export const CHILEAN_NAMES = [
  'Camila', 'Tomás', 'Florencia', 'Diego', 'Martina', 'Benjamín',
  'Sofía', 'Lucas', 'Javiera', 'Vicente', 'Isidora', 'Agustín',
  'Catalina', 'Mateo', 'Emilia', 'Joaquín', 'Valentina', 'Matías',
  'Antonia', 'Sebastián', 'Renata', 'Alonso', 'Maite', 'Gabriel'
];

export const CHILEAN_PLACES = [
  'el Terminal Asoagro de Arica',
  'la feria libre del barrio',
  'el almacén Don Pedro',
  'el Valle de Azapa',
  'la biblioteca de la escuela',
  'el patio techado de la escuela',
  'la librería del centro',
  'el quiosco escolar'
];

export function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function randChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function shuffle<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function uniqueMcOptions(correct: string, candidates: string[], fallbackPool: string[] = []): string[] {
  const seen = new Set<string>([correct]);
  const distractors: string[] = [];
  for (const c of [...candidates, ...fallbackPool]) {
    if (c && !seen.has(c)) {
      seen.add(c);
      distractors.push(c);
      if (distractors.length === 3) break;
    }
  }
  return shuffle([correct, ...distractors]);
}

export function formatCLP(amount: number): string {
  return `$${Math.round(amount).toLocaleString('es-CL')}`;
}

export function formatDec(n: number): string {
  const rounded = Math.round(n * 10000) / 10000;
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

export function simplifyFrac(num: number, den: number): { n: number; d: number; str: string } {
  if (num === 0) return { n: 0, d: 1, str: '0' };
  const sign = (num < 0) !== (den < 0) ? -1 : 1;
  const an = Math.abs(num);
  const ad = Math.abs(den);
  const g = gcd(an, ad);
  const sn = sign * (an / g);
  const sd = ad / g;
  return {
    n: sn,
    d: sd,
    str: sd === 1 ? `${sn}` : `${sn}/${sd}`,
  };
}

export type OAGenFn = (
  level: 'facil' | 'medio' | 'dificil',
  oa: LearningObjective,
  qId: string,
  variant: number
) => Question;
