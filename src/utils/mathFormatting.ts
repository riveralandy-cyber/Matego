const PLAIN_TO_SUP: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '+': '⁺',
  '-': '⁻',
  '−': '⁻',
  '(': '⁽',
  ')': '⁾',
  n: 'ⁿ',
  x: 'ˣ',
  y: 'ʸ',
};

const SUP_TO_PLAIN: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  '⁺': '+',
  '⁻': '-',
  '⁽': '(',
  '⁾': ')',
  'ⁿ': 'n',
  'ˣ': 'x',
  'ʸ': 'y',
};

/**
 * Converts digits, signs, and basic variables into Unicode superscript characters
 * (e.g. 2 -> "²", 12 -> "¹²", -3 -> "⁻³") for readable power notation in Chile.
 */
export function toSuperscript(value: string | number): string {
  return String(value)
    .split('')
    .map(ch => PLAIN_TO_SUP[ch] ?? ch)
    .join('');
}

export interface MathSegment {
  text: string;
  isSup: boolean;
}

const MATH_SUP_REGEX = /([⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾ⁿˣʸ]+)|\^\(([^)]+)\)|\^([+-−]?\d+|[a-zA-Z])/g;

/**
 * Splits a math string containing Unicode superscripts (e.g. "(-3)²", "10⁵")
 * or legacy caret notation (e.g. "(-3)^2", "10^5", "2^(3+2)") into plain and
 * superscript segments for clean UI, PDF, and Word rendering.
 */
export function splitMathSegments(input: string): MathSegment[] {
  if (!input) return [];
  const segments: MathSegment[] = [];
  let lastIndex = 0;
  MATH_SUP_REGEX.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = MATH_SUP_REGEX.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: input.slice(lastIndex, match.index), isSup: false });
    }
    if (match[1] !== undefined) {
      const plain = match[1]
        .split('')
        .map(ch => SUP_TO_PLAIN[ch] ?? ch)
        .join('');
      segments.push({ text: plain, isSup: true });
    } else if (match[2] !== undefined) {
      segments.push({ text: match[2], isSup: true });
    } else if (match[3] !== undefined) {
      segments.push({ text: match[3].replace(/−/g, '-'), isSup: true });
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < input.length) {
    segments.push({ text: input.slice(lastIndex), isSup: false });
  }

  return segments;
}

export function hasMathSuperscript(input: string): boolean {
  if (!input) return false;
  MATH_SUP_REGEX.lastIndex = 0;
  return MATH_SUP_REGEX.test(input);
}
