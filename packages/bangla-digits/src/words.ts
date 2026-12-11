import { type NumericInput, parseNumericInput, roundParts } from './core.js';

/**
 * Bangladesh everyday orthography.
 *
 * 20 is বিশ (as on the twenty-taka note), 100 is একশো, and 1,00,000 is লাখ.
 * Counts at and above one কোটি are spelled in কোটি, so 10^9 is একশো কোটি
 * (one শত কোটি) and 10^14 is এক কোটি কোটি. Formal cheque wording
 * (লক্ষ, একশত, এবং … মাত্র) is a different register and is not used here.
 *
 * The 0–99 list uses the common Bangladesh spellings, including উনত্রিশ (29),
 * উনচল্লিশ (39), and উনআশি (79).
 */
const BELOW_100: readonly string[] = [
  'শূন্য',
  'এক',
  'দুই',
  'তিন',
  'চার',
  'পাঁচ',
  'ছয়',
  'সাত',
  'আট',
  'নয়',
  'দশ',
  'এগারো',
  'বারো',
  'তেরো',
  'চৌদ্দ',
  'পনেরো',
  'ষোলো',
  'সতেরো',
  'আঠারো',
  'উনিশ',
  'বিশ',
  'একুশ',
  'বাইশ',
  'তেইশ',
  'চব্বিশ',
  'পঁচিশ',
  'ছাব্বিশ',
  'সাতাশ',
  'আটাশ',
  'উনত্রিশ',
  'ত্রিশ',
  'একত্রিশ',
  'বত্রিশ',
  'তেত্রিশ',
  'চৌত্রিশ',
  'পঁয়ত্রিশ',
  'ছত্রিশ',
  'সাঁইত্রিশ',
  'আটত্রিশ',
  'উনচল্লিশ',
  'চল্লিশ',
  'একচল্লিশ',
  'বিয়াল্লিশ',
  'তেতাল্লিশ',
  'চুয়াল্লিশ',
  'পঁয়তাল্লিশ',
  'ছেচল্লিশ',
  'সাতচল্লিশ',
  'আটচল্লিশ',
  'উনপঞ্চাশ',
  'পঞ্চাশ',
  'একান্ন',
  'বাহান্ন',
  'তিপ্পান্ন',
  'চুয়ান্ন',
  'পঞ্চান্ন',
  'ছাপ্পান্ন',
  'সাতান্ন',
  'আটান্ন',
  'উনষাট',
  'ষাট',
  'একষট্টি',
  'বাষট্টি',
  'তেষট্টি',
  'চৌষট্টি',
  'পঁয়ষট্টি',
  'ছেষট্টি',
  'সাতষট্টি',
  'আটষট্টি',
  'উনসত্তর',
  'সত্তর',
  'একাত্তর',
  'বাহাত্তর',
  'তিয়াত্তর',
  'চুয়াত্তর',
  'পঁচাত্তর',
  'ছিয়াত্তর',
  'সাতাত্তর',
  'আটাত্তর',
  'উনআশি',
  'আশি',
  'একাশি',
  'বিরাশি',
  'তিরাশি',
  'চুরাশি',
  'পঁচাশি',
  'ছিয়াশি',
  'সাতাশি',
  'আটাশি',
  'উননব্বই',
  'নব্বই',
  'একানব্বই',
  'বিরানব্বই',
  'তিরানব্বই',
  'চুরানব্বই',
  'পঁচানব্বই',
  'ছিয়ানব্বই',
  'সাতানব্বই',
  'আটানব্বই',
  'নিরানব্বই',
];

const POISHA = 'পয়সা';

function wordBelow100(value: number): string {
  const word = BELOW_100[value];
  if (word === undefined) throw new RangeError(`Expected a number from 0 to 99, received ${value}`);
  return word;
}

function threeDigits(value: number): string {
  if (value <= 0) return '';
  if (value < 100) return wordBelow100(value);
  const hundreds = Math.floor(value / 100);
  const rest = value % 100;
  const head = `${wordBelow100(hundreds)}শো`;
  return rest === 0 ? head : `${head} ${wordBelow100(rest)}`;
}

function belowCrore(digits: string): string {
  const padded = digits.padStart(7, '0');
  const lakh = Number(padded.slice(0, 2));
  const thousand = Number(padded.slice(2, 4));
  const last = Number(padded.slice(4));
  const parts: string[] = [];
  if (lakh > 0) parts.push(`${wordBelow100(lakh)} লাখ`);
  if (thousand > 0) parts.push(`${wordBelow100(thousand)} হাজার`);
  const tail = threeDigits(last);
  if (tail) parts.push(tail);
  return parts.join(' ');
}

function integerToWords(digits: string): string {
  const value = digits.replace(/^0+/, '') || '0';
  if (value === '0') return wordBelow100(0);
  if (value.length <= 7) return belowCrore(value);
  const crore = value.slice(0, -7).replace(/^0+/, '') || '0';
  const rest = value.slice(-7).replace(/^0+/, '');
  const parts = [`${integerToWords(crore)} কোটি`];
  if (rest) {
    const tail = belowCrore(rest);
    if (tail) parts.push(tail);
  }
  return parts.join(' ');
}

/**
 * Spell an integer or decimal in Bengali.
 *
 * The fraction is read digit by digit after দশমিক. Trailing zeros in a
 * string amount are ignored, so `"1.50"` and `1.5` are both `এক দশমিক পাঁচ`.
 * Negatives are prefixed with ঋণাত্মক.
 *
 * @example
 * numberToBanglaWords(125000) // "এক লাখ পঁচিশ হাজার"
 * numberToBanglaWords(10000000) // "এক কোটি"
 * numberToBanglaWords(29) // "উনত্রিশ"
 */
export function numberToBanglaWords(input: NumericInput): string {
  const parts = parseNumericInput(input);
  let text = integerToWords(parts.int);
  if (parts.frac) {
    const fraction = [...parts.frac].map((digit) => wordBelow100(Number(digit))).join(' ');
    text = `${text} দশমিক ${fraction}`;
  }
  if (parts.sign < 0) text = `ঋণাত্মক ${text}`;
  return text.normalize('NFC');
}

/**
 * Spell a taka amount for an invoice or cheque.
 *
 * The amount is rounded half away from zero to the nearest poisha.
 * A zero poisha part is omitted.
 *
 * @example
 * takaToBanglaWords('125000.50') // "এক লাখ পঁচিশ হাজার টাকা পঞ্চাশ পয়সা"
 */
export function takaToBanglaWords(amount: NumericInput): string {
  const parts = roundParts(parseNumericInput(amount), 2);
  const taka = integerToWords(parts.int);
  const poisha = Number(parts.frac);
  let text = poisha === 0 ? `${taka} টাকা` : `${taka} টাকা ${integerToWords(String(poisha))} ${POISHA}`;
  if (parts.sign < 0) text = `ঋণাত্মক ${text}`;
  return text.normalize('NFC');
}
