/** Digit maps, exact decimal parsing, and South Asian grouping. */

export type DigitScript = 'bn' | 'en';
export type TakaSymbol = '৳' | 'BDT' | 'টাকা';
export type NumericInput = number | string | bigint;

export interface DecimalParts {
  /** `-1` or `1`. Zero is always positive. */
  sign: -1 | 1;
  /** Integer digits without leading zeros. At least `"0"`. */
  int: string;
  /**
   * Fractional digits without trailing zeros.
   * Leading zeros are kept (`"05"` is five hundredths, not five tenths).
   */
  frac: string;
}

const EN_DIGITS = '0123456789';
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const NUMERIC = /^[+-]?(?:\d+\.?\d*|\.\d+)$/;

export function mapDigits(text: string, from: string, to: string): string {
  let out = '';
  for (const ch of text) {
    const index = from.indexOf(ch);
    out += index === -1 ? ch : to.charAt(index);
  }
  return out;
}

export function toWesternDigitChars(text: string): string {
  return mapDigits(text, BN_DIGITS, EN_DIGITS);
}

export function toBanglaDigitChars(text: string): string {
  return mapDigits(text, EN_DIGITS, BN_DIGITS);
}

function textOf(input: NumericInput): string {
  if (typeof input === 'string') return input.normalize('NFC');
  if (typeof input === 'number' || typeof input === 'bigint') {
    return formatPlain(parseNumericInput(input));
  }
  throw new TypeError('Expected a string, number, or bigint');
}

export function toBanglaDigits(input: NumericInput): string {
  return toBanglaDigitChars(textOf(input));
}

export function toWesternDigits(input: NumericInput): string {
  return toWesternDigitChars(textOf(input));
}

export function parseNumericInput(input: NumericInput): DecimalParts {
  if (typeof input === 'bigint') return fromIntegerString(input.toString());
  if (typeof input === 'number') return fromNumber(input);
  if (typeof input === 'string') return fromString(input);
  throw new TypeError('Expected a string, number, or bigint');
}

function fromIntegerString(raw: string): DecimalParts {
  const negative = raw.startsWith('-');
  const digits = (negative ? raw.slice(1) : raw).replace(/^0+/, '') || '0';
  return { sign: negative && digits !== '0' ? -1 : 1, int: digits, frac: '' };
}

function fromNumber(value: number): DecimalParts {
  if (!Number.isFinite(value)) throw new TypeError('Expected a finite number');
  if (value === 0) return { sign: 1, int: '0', frac: '' };
  const negative = value < 0;
  const abs = Math.abs(value);
  const text = Number.isSafeInteger(abs)
    ? abs.toString()
    : Number.isInteger(abs)
      ? expandExponent(abs.toString())
      : trimFraction(expandExponent(abs.toPrecision(15)));
  return splitPlain(text, negative);
}

function fromString(original: string): DecimalParts {
  let text = original.normalize('NFC').trim();
  if (!text) throw new Error(`Cannot parse number: ${original}`);
  text = text.replace(/৳|টাকা|(?:BDT|Tk)\.?/gi, '');
  text = toWesternDigitChars(text);
  text = text.replace(/[\s\u00A0\u202F,_٬]+/g, '');
  text = text.replace(/\u2212/g, '-');
  if (!text || !NUMERIC.test(text)) throw new Error(`Cannot parse number: ${original}`);

  const negative = text.startsWith('-');
  const body = text.replace(/^[+-]/, '');
  let intPart: string;
  let frac: string;
  if (body.startsWith('.')) {
    intPart = '0';
    frac = body.slice(1);
  } else if (body.endsWith('.')) {
    intPart = body.slice(0, -1);
    frac = '';
  } else if (body.includes('.')) {
    const dot = body.indexOf('.');
    intPart = body.slice(0, dot);
    frac = body.slice(dot + 1);
  } else {
    intPart = body;
    frac = '';
  }
  intPart = intPart.replace(/^0+/, '') || '0';
  frac = frac.replace(/0+$/, '');
  const zero = intPart === '0' && frac === '';
  return { sign: negative && !zero ? -1 : 1, int: intPart, frac };
}

/** Expand a non-negative scientific-notation string. Other strings pass through. */
export function expandExponent(value: string): string {
  const match = /^(\d+(?:\.\d+)?)[eE]([+-]?\d+)$/.exec(value);
  if (!match) return value;
  const base = match[1] ?? '';
  const exp = Number(match[2]);
  const dot = base.indexOf('.');
  const whole = dot === -1 ? base : base.slice(0, dot);
  const fraction = dot === -1 ? '' : base.slice(dot + 1);
  const digits = `${whole}${fraction}`;
  const point = whole.length + exp;
  if (point <= 0) return `0.${'0'.repeat(-point)}${digits}`;
  if (point >= digits.length) return `${digits}${'0'.repeat(point - digits.length)}`;
  return `${digits.slice(0, point)}.${digits.slice(point)}`;
}

function trimFraction(plain: string): string {
  if (!plain.includes('.')) return plain.replace(/^0+(?=\d)/, '') || '0';
  const dot = plain.indexOf('.');
  const intPart = plain.slice(0, dot).replace(/^0+(?=\d)/, '') || '0';
  const frac = plain.slice(dot + 1).replace(/0+$/, '');
  return frac ? `${intPart}.${frac}` : intPart;
}

function splitPlain(plain: string, negative: boolean): DecimalParts {
  const cleaned = trimFraction(plain);
  const dot = cleaned.indexOf('.');
  if (dot === -1) {
    const intPart = cleaned.replace(/^0+/, '') || '0';
    return { sign: negative && intPart !== '0' ? -1 : 1, int: intPart, frac: '' };
  }
  const intPart = cleaned.slice(0, dot).replace(/^0+/, '') || '0';
  const frac = cleaned.slice(dot + 1);
  const zero = intPart === '0' && frac === '';
  return { sign: negative && !zero ? -1 : 1, int: intPart, frac };
}

export function formatPlain(parts: DecimalParts): string {
  const body = parts.frac ? `${parts.int}.${parts.frac}` : parts.int;
  return parts.sign < 0 ? `-${body}` : body;
}

export function readDecimals(decimals: number | undefined): number | undefined {
  if (decimals === undefined) return undefined;
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 20) {
    throw new RangeError('decimals must be an integer from 0 to 20');
  }
  return decimals;
}

export function normalizeDigits(digits: string | undefined): DigitScript {
  if (digits === undefined) return 'bn';
  if (digits === 'bn' || digits === 'en') return digits;
  throw new TypeError('digits must be "bn" or "en"');
}

export function normalizeSymbol(symbol: string | undefined): TakaSymbol {
  if (symbol === undefined) return '৳';
  if (symbol === '৳' || symbol === 'BDT' || symbol === 'টাকা') return symbol;
  throw new TypeError('symbol must be "৳", "BDT", or "টাকা"');
}

function addOne(digits: string): string {
  const chars = digits.split('');
  let carry = 1;
  for (let i = chars.length - 1; i >= 0 && carry; i -= 1) {
    const sum = (chars[i] ?? '0').charCodeAt(0) - 48 + carry;
    chars[i] = String(sum % 10);
    carry = Math.floor(sum / 10);
  }
  if (carry) chars.unshift('1');
  return chars.join('');
}

/** Round half away from zero. `places` pads the fraction, including trailing zeros. */
export function roundParts(parts: DecimalParts, places: number): DecimalParts {
  const frac = parts.frac;
  if (frac.length <= places) {
    return zeroFix(parts.sign, parts.int, frac.padEnd(places, '0'));
  }
  const kept = frac.slice(0, places);
  const next = frac.charCodeAt(places) - 48;
  if (next < 5) return zeroFix(parts.sign, parts.int, kept);
  const added = addOne(`${parts.int}${kept}`);
  if (places === 0) {
    return zeroFix(parts.sign, added.replace(/^0+/, '') || '0', '');
  }
  const outFrac = added.slice(-places).padStart(places, '0');
  const outInt = added.slice(0, -places).replace(/^0+/, '') || '0';
  return zeroFix(parts.sign, outInt, outFrac);
}

function zeroFix(sign: -1 | 1, intPart: string, frac: string): DecimalParts {
  const zero = intPart === '0' && /^0*$/.test(frac);
  return { sign: zero ? 1 : sign, int: intPart, frac };
}

/** Last three digits, then groups of two: `12,34,567`. */
export function groupIndian(intPart: string): string {
  if (intPart.length <= 3) return intPart;
  const head = intPart.slice(0, -3);
  const tail = intPart.slice(-3);
  const groups: string[] = [];
  for (let i = head.length; i > 0; i -= 2) {
    groups.unshift(head.slice(Math.max(0, i - 2), i));
  }
  return `${groups.join(',')},${tail}`;
}

export function formatGrouped(parts: DecimalParts, digits: DigitScript): string {
  const grouped = groupIndian(parts.int);
  const body = parts.frac ? `${grouped}.${parts.frac}` : grouped;
  const signed = parts.sign < 0 ? `-${body}` : body;
  return digits === 'bn' ? toBanglaDigitChars(signed) : signed;
}
