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

export function numberToSpanishWords(num: number): string {
  const n = Math.floor(Math.abs(num));
  if (n === 0) return 'cero';
  if (n === 100) return 'cien';

  const unidades = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
  const especiales = ['diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve'];
  const veintes = ['veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
  const decenas = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
  const centenas = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];

  const under1000 = (x: number, isApocope = false): string => {
    if (x === 0) return '';
    if (x === 100) return 'cien';
    const c = Math.floor(x / 100);
    const rest = x % 100;
    const parts: string[] = [];
    if (c > 0) parts.push(centenas[c]);
    if (rest > 0) {
      if (rest < 10) {
        parts.push(isApocope && rest === 1 ? 'un' : unidades[rest]);
      } else if (rest < 20) {
        parts.push(especiales[rest - 10]);
      } else if (rest < 30) {
        parts.push(isApocope && rest === 21 ? 'veintiún' : veintes[rest - 20]);
      } else {
        const d = Math.floor(rest / 10);
        const u = rest % 10;
        if (u === 0) {
          parts.push(decenas[d]);
        } else {
          parts.push(`${decenas[d]} y ${isApocope && u === 1 ? 'un' : unidades[u]}`);
        }
      }
    }
    return parts.join(' ');
  };

  if (n < 1000) return under1000(n);
  if (n < 1000000) {
    const miles = Math.floor(n / 1000);
    const rem = n % 1000;
    const milesTxt = miles === 1 ? 'mil' : `${under1000(miles, true)} mil`;
    return rem === 0 ? milesTxt : `${milesTxt} ${under1000(rem)}`;
  }
  return n.toLocaleString('es-CL');
}
