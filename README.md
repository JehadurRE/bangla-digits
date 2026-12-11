<p align="center">
  <img src="docs/images/overview.png" width="1040" alt="125000.50 formatted as ৳১,২৫,০০০.৫০ and written as এক লাখ পঁচিশ হাজার টাকা পঞ্চাশ পয়সা. Also 10000000 as এক কোটি, 29/39/79 as উনত্রিশ, উনচল্লিশ, উনআশি, and 1234567.89 as ১২,৩৪,৫৬৭.৮৯.">
</p>

# bangla-digits

Bengali and Western digit conversion, South Asian lakh-crore formatting, BDT currency formatting, and Bengali number-to-words. The same behavior ships as a zero-dependency TypeScript package and a zero-dependency Dart package.

Maintained by [Md. Jehadur Rahman Emran](https://jehadurre.me) (JehadurRE).

## Install

```bash
npm install bangla-digits
```

```bash
dart pub add bangla_digits
```

## TypeScript

```ts
import {
  toBanglaDigits,
  toWesternDigits,
  formatBanglaNumber,
  formatTaka,
  numberToBanglaWords,
  takaToBanglaWords,
  parseBanglaNumber,
} from "bangla-digits";

toBanglaDigits("Total: 1,250.50");
// "Total: ১,২৫০.৫০"

toWesternDigits("দাম ১,২৫০.৫০ টাকা");
// "দাম 1,250.50 টাকা"

formatBanglaNumber(1234567.89, { digits: "bn", decimals: 2 });
// "১২,৩৪,৫৬৭.৮৯"

formatTaka("1234567.5");
// "৳১২,৩৪,৫৬৭.৫০"

formatTaka(1234567.5, { digits: "en", symbol: "BDT" });
// "BDT 12,34,567.50"

numberToBanglaWords(125000);
// "এক লাখ পঁচিশ হাজার"

numberToBanglaWords(10000000);
// "এক কোটি"

numberToBanglaWords(29);
// "উনত্রিশ"

takaToBanglaWords("125000.50");
// "এক লাখ পঁচিশ হাজার টাকা পঞ্চাশ পয়সা"

parseBanglaNumber("৳১২,৩৪,৫৬৭.৫০");
// 1234567.5
```

The package is dual ESM and CJS, with types, and has no runtime dependencies.

## Dart

```dart
import 'package:bangla_digits/bangla_digits.dart';

toBanglaDigits('Total: 1,250.50');
formatBanglaNumber(1234567.89, digits: 'bn', decimals: 2);
formatTaka(1234567.5); // ৳১২,৩৪,৫৬৭.৫০
numberToBanglaWords(125000); // এক লাখ পঁচিশ হাজার
takaToBanglaWords('125000.50');
parseBanglaNumber('৳১২,৩৪,৫৬৭.৫০');
```

`example/main.dart` in the Dart package prints a short tour. The package has no runtime dependencies and analyzes with strict language settings.

## API

| Function | What it does |
| --- | --- |
| `toBanglaDigits(input)` | Maps `0-9` to `০-৯`. Signs, decimals, commas, and surrounding text stay put. |
| `toWesternDigits(input)` | Maps `০-৯` to `0-9`. |
| `formatBanglaNumber(num, { digits, decimals })` | South Asian grouping: `12,34,567.89`. `digits` is `'bn'` (default) or `'en'`. `decimals` rounds half away from zero. |
| `formatTaka(amount, { digits, symbol })` | Taka with two decimal places. `symbol` is `'৳'` (default), `'BDT'`, or `'টাকা'`. |
| `numberToBanglaWords(num)` | Bengali words. Fractions are read digit by digit after দশমিক. |
| `takaToBanglaWords(amount)` | Taka and poisha, rounded to the nearest poisha. |
| `parseBanglaNumber(input)` | Reads a Bengali or Western formatted number, including `৳`, `টাকা`, `BDT`, and `Tk`. |

`formatBanglaNumber`, `formatTaka`, and the word functions accept a string, number, or `BigInt` / Dart `int`. A string keeps every digit, so pass `"12345678901234567890"` or a `BigInt` when the integer must stay exact. A JavaScript `number` is exact only through `Number.MAX_SAFE_INTEGER`. `parseBanglaNumber` returns a floating-point value.

`৳` is prefixed (`৳১২.০০`). `BDT` is prefixed with a space (`BDT 12.00`). `টাকা` follows the amount (`১২.০০ টাকা`). A minus sign comes first (`-৳১২.০০`).

## Number words

Spellings follow everyday Bangladesh usage. 20 is বিশ, 100 is একশো, and 100,000 is লাখ. 29, 39, and 79 are উনত্রিশ, উনচল্লিশ, and উনআশি. Zero is শূন্য.

From one কোটি upward, the count of crores is spelled out. `1,00,00,00,000` (one শত কোটি) is একশো কোটি. `10^14` is এক কোটি কোটি.

```text
125000     এক লাখ পঁচিশ হাজার
10000000   এক কোটি
1000000000 একশো কোটি
125000.50  এক লাখ পঁচিশ হাজার টাকা পঞ্চাশ পয়সা
```

## Playground

`apps/playground` is a static page: type a number or a line of Bangla text and see digit conversion, lakh-crore grouping, taka, and words update together. Open `apps/playground/index.html`, or deploy this repository on Vercel. `vercel.json` builds the library and publishes that directory. The page has no framework and no runtime dependencies; Noto Sans Bengali and Noto Serif Bengali are included under the SIL Open Font License.

## Development

```bash
npm install
npm test
npm run build

cd packages/bangla_digits
dart pub get
dart analyze
dart test
```

JavaScript tests use Vitest. Dart tests use `dart test`. Both read [`conformance/cases.json`](conformance/cases.json), so the two packages stay on the same results. GitHub Actions runs both suites.

## License

[MIT](LICENSE) © 2026 Md. Jehadur Rahman Emran
