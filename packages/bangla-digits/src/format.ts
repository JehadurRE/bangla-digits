import {
  type DecimalParts,
  type DigitScript,
  type NumericInput,
  type TakaSymbol,
  formatGrouped,
  normalizeDigits,
  normalizeSymbol,
  parseNumericInput,
  readDecimals,
  roundParts,
} from './core.js';

export interface FormatBanglaNumberOptions {
  /** Digit script. Defaults to Bengali. */
  digits?: DigitScript;
  /**
   * Fixed decimal places, rounded half away from zero.
   * Omit to keep significant fraction digits and drop trailing zeros.
   */
  decimals?: number;
}

export interface FormatTakaOptions {
  /** Digit script. Defaults to Bengali. */
  digits?: DigitScript;
  /**
   * Currency marker. `৳` is prefixed, `BDT` is prefixed with a space,
   * and `টাকা` follows the amount. Defaults to `৳`.
   */
  symbol?: TakaSymbol;
}

/**
 * Format a number with South Asian / Bangla grouping (`12,34,567.89`).
 *
 * Strings may contain Bengali or Western digits, grouping commas, spaces,
 * and the currency markers `৳`, `টাকা`, `BDT`, or `Tk`. `bigint` and digit
 * strings keep integers exactly; a JS `number` is only exact up to
 * `Number.MAX_SAFE_INTEGER`.
 */
export function formatBanglaNumber(
  input: NumericInput,
  options?: FormatBanglaNumberOptions,
): string {
  const opts = options ?? {};
  const digits = normalizeDigits(opts.digits);
  const places = readDecimals(opts.decimals);
  const parsed = parseNumericInput(input);
  const parts = places === undefined ? parsed : roundParts(parsed, places);
  return formatGrouped(parts, digits);
}

/**
 * Format an amount as Bangladeshi Taka, always with two decimal places.
 *
 * @example
 * formatTaka(1234567.5) // "৳১২,৩৪,৫৬৭.৫০"
 */
export function formatTaka(amount: NumericInput, options?: FormatTakaOptions): string {
  const opts = options ?? {};
  const digits = normalizeDigits(opts.digits);
  const symbol = normalizeSymbol(opts.symbol);
  const parts: DecimalParts = roundParts(parseNumericInput(amount), 2);
  const amountText = formatGrouped({ ...parts, sign: 1 }, digits);
  const body =
    symbol === '৳' ? `৳${amountText}` : symbol === 'BDT' ? `BDT ${amountText}` : `${amountText} টাকা`;
  return parts.sign < 0 ? `-${body}` : body;
}
