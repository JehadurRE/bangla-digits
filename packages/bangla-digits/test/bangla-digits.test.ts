import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  formatBanglaNumber,
  formatTaka,
  numberToBanglaWords,
  parseBanglaNumber,
  takaToBanglaWords,
  toBanglaDigits,
  toWesternDigits,
  type NumericInput,
} from '../src/index.js';

interface Case {
  fn?: string;
  in?: string | number | null;
  out?: string | number;
  digits?: string;
  decimals?: number;
  symbol?: string;
  bigint?: boolean;
  error?: string;
  only?: 'js' | 'dart';
  special?: 'infinity' | '1e21' | '1e-7';
}

interface Fixture {
  below100: string[];
  toBanglaDigits: Case[];
  toWesternDigits: Case[];
  formatBanglaNumber: Case[];
  formatTaka: Case[];
  numberToBanglaWords: Case[];
  takaToBanglaWords: Case[];
  parseBanglaNumber: Case[];
  errors: Case[];
}

const here = dirname(fileURLToPath(import.meta.url));
const fixture = JSON.parse(
  readFileSync(resolve(here, '../../../conformance/cases.json'), 'utf8'),
) as Fixture;

function materialize(entry: Case): NumericInput {
  if (entry.special === 'infinity') return Number.POSITIVE_INFINITY;
  if (entry.special === '1e21') return 1e21;
  if (entry.special === '1e-7') return 1e-7;
  if (entry.bigint) return BigInt(String(entry.in));
  if (typeof entry.in === 'string' || typeof entry.in === 'number' || typeof entry.in === 'bigint') {
    return entry.in;
  }
  throw new TypeError('Expected a string, number, or bigint');
}

function title(name: string, entry: Case): string {
  const input = entry.special ?? (entry.bigint ? `${entry.in}n` : JSON.stringify(entry.in));
  const opts = [
    entry.digits === undefined ? '' : `digits=${entry.digits}`,
    entry.decimals === undefined ? '' : `decimals=${entry.decimals}`,
    entry.symbol === undefined ? '' : `symbol=${entry.symbol}`,
  ].filter(Boolean);
  const suffix = entry.error ? ` throws` : ` → ${entry.out}`;
  return `${name}(${input}${opts.length ? `, ${opts.join(', ')}` : ''})${suffix}`;
}

function run(name: string, entry: Case): unknown {
  const input = materialize(entry);
  switch (name) {
    case 'toBanglaDigits':
      return toBanglaDigits(input);
    case 'toWesternDigits':
      return toWesternDigits(input);
    case 'formatBanglaNumber':
      return formatBanglaNumber(input, {
        ...(entry.digits === undefined ? {} : { digits: entry.digits as 'bn' | 'en' }),
        ...(entry.decimals === undefined ? {} : { decimals: entry.decimals }),
      });
    case 'formatTaka':
      return formatTaka(input, {
        ...(entry.digits === undefined ? {} : { digits: entry.digits as 'bn' | 'en' }),
        ...(entry.symbol === undefined ? {} : { symbol: entry.symbol as '৳' | 'BDT' | 'টাকা' }),
      });
    case 'numberToBanglaWords':
      return numberToBanglaWords(input);
    case 'takaToBanglaWords':
      return takaToBanglaWords(input);
    case 'parseBanglaNumber':
      return parseBanglaNumber(String(entry.in));
    default:
      throw new Error(`Unknown function ${name}`);
  }
}

const tables: Array<[keyof Fixture, string]> = [
  ['toBanglaDigits', 'toBanglaDigits'],
  ['toWesternDigits', 'toWesternDigits'],
  ['formatBanglaNumber', 'formatBanglaNumber'],
  ['formatTaka', 'formatTaka'],
  ['numberToBanglaWords', 'numberToBanglaWords'],
  ['takaToBanglaWords', 'takaToBanglaWords'],
  ['parseBanglaNumber', 'parseBanglaNumber'],
];

for (const [key, name] of tables) {
  describe(name, () => {
    for (const entry of fixture[key] as Case[]) {
      if (entry.only === 'dart') continue;
      it(title(name, entry), () => {
        expect(run(name, entry)).toBe(entry.out);
      });
    }
  });
}

describe('errors', () => {
  for (const entry of fixture.errors) {
    if (entry.only === 'dart') continue;
    const name = entry.fn ?? '';
    it(title(name, entry), () => {
      let message = '';
      try {
        run(name, entry);
      } catch (error) {
        message = error instanceof Error ? error.message : String(error);
      }
      expect(message).toBe(entry.error);
    });
  }
});

describe('numberToBanglaWords 0–99', () => {
  fixture.below100.forEach((word, n) => {
    it(`${n} → ${word}`, () => {
      expect(numberToBanglaWords(n)).toBe(word);
      expect(numberToBanglaWords(String(n))).toBe(word);
    });
  });
});
