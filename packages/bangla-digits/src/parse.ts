import { formatPlain, parseNumericInput } from './core.js';

/**
 * Parse a Bengali or Western formatted number into a JS number.
 *
 * Accepts grouping commas, spaces, ASCII or Unicode minus, an optional
 * leading `+`, and the currency markers `৳`, `টাকা`, `BDT`, and `Tk`.
 * Integers beyond `Number.MAX_SAFE_INTEGER` are returned as the nearest
 * double. Throws if the text is empty or not a single number.
 *
 * @example
 * parseBanglaNumber('৳১২,৩৪,৫৬৭.৫০') // 1234567.5
 */
export function parseBanglaNumber(input: string): number {
  if (typeof input !== 'string') throw new TypeError('Expected a string');
  if (!input.trim()) throw new Error('Cannot parse an empty string');
  return Number(formatPlain(parseNumericInput(input)));
}
