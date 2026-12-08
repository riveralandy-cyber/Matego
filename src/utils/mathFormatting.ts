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

export interface MathFraction {
  num: string;
  den: string;
  neg?: boolean;
}

export interface MathSegment {
  text: string;
  isSup: boolean;
  frac?: MathFraction;
}

const MATH_SUP_REGEX = /([⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾ⁿˣʸ]+)|\^\(([^)]+)\)|\^([+-−]?\d+|[a-zA-Z])/g;

// Matches numeric, placeholder (?), or simple monomial fractions (e.g. 3/4, -1/5, ?/15, x/2, y/x)
const MATH_FRAC_CANDIDATE_REGEX =
  /([-−])?(\d+[a-zA-Z]?|\?|[a-zA-Z])\/(\d+|\?|[a-zA-Z])/g;

const LETTER_OR_DIGIT_RE = /[a-zA-ZÁÉÍÓÚáéíóúñÑ0-9]/;
const SIGN_PREFIX_ALLOWED_RE = /^[\s([=+×÷·:,;¿]$/;

function splitSuperscriptsOnly(input: string): MathSegment[] {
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

function isValidFractionToken(
  input: string,
  matchStart: number,
  matchEnd: number,
  sign: string | undefined,
  num: string,
  den: string
): boolean {
  const prevChar = matchStart > 0 ? input[matchStart - 1] : '';
  const nextChar = matchEnd < input.length ? input[matchEnd] : '';

  // Reject dates (12/05/2026), URLs, or partial word tokens
  if (prevChar === '/' || nextChar === '/') return false;
  if (prevChar === '$' || prevChar === '°') return false;
  if (prevChar && LETTER_OR_DIGIT_RE.test(prevChar)) return false;
  if (nextChar && LETTER_OR_DIGIT_RE.test(nextChar)) return false;

  // Reject abbreviations/units where both sides are letters (c/u, m/s, km/h), except coordinate/slope ratio y/x
  const isLetterOnly = (s: string) => /^[a-zA-Z]$/.test(s);
  if (isLetterOnly(num) && isLetterOnly(den)) {
    const pair = `${num}/${den}`;
    if (pair !== 'y/x') return false;
  }

  // If sign was captured, verify it's a unary negative sign rather than a tight subtraction (e.g. 5-1/2)
  if (sign && matchStart > 0 && !SIGN_PREFIX_ALLOWED_RE.test(prevChar)) {
    return false;
  }

  return true;
}

/**
 * Splits a math string containing Unicode superscripts (e.g. "(-3)²", "10⁵"),
 * caret notation (e.g. "10^5"), and fractions (e.g. "3/4", "−1/5", "?/15", "x/2")
 * into structured segments for clean vertical fraction & superscript rendering across UI, PDF, and Word.
 */
export function splitMathSegments(input: string): MathSegment[] {
  if (!input) return [];
  const segments: MathSegment[] = [];
  let lastIndex = 0;
  MATH_FRAC_CANDIDATE_REGEX.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = MATH_FRAC_CANDIDATE_REGEX.exec(input)) !== null) {
    const [full, sign, num, den] = match;
    let start = match.index;
    const end = start + full.length;
    let effectiveSign: string | undefined = sign;

    // If a leading '-'/'−' wasn't allowed as unary (e.g. "5-1/2"), retry starting after the sign
    if (
      effectiveSign &&
      !isValidFractionToken(input, start, end, effectiveSign, num, den)
    ) {
      const noSignStart = start + effectiveSign.length;
      if (isValidFractionToken(input, noSignStart, end, undefined, num, den)) {
        start = noSignStart;
        effectiveSign = undefined;
      } else {
        continue;
      }
    } else if (!isValidFractionToken(input, start, end, effectiveSign, num, den)) {
      continue;
    }

    if (start > lastIndex) {
      segments.push(...splitSuperscriptsOnly(input.slice(lastIndex, start)));
    }
    segments.push({
      text: effectiveSign ? `-${num}/${den}` : `${num}/${den}`,
      isSup: false,
      frac: {
        num,
        den,
        neg: Boolean(effectiveSign),
      },
    });
    lastIndex = end;
  }

  if (lastIndex < input.length) {
    segments.push(...splitSuperscriptsOnly(input.slice(lastIndex)));
  }

  return segments;
}

export function hasMathSuperscript(input: string): boolean {
  if (!input) return false;
  MATH_SUP_REGEX.lastIndex = 0;
  if (MATH_SUP_REGEX.test(input)) return true;
  return splitMathSegments(input).some(s => Boolean(s.frac));
}
