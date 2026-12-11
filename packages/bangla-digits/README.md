# bangla-digits

Bengali and Western digit conversion, South Asian lakh-crore formatting, BDT currency formatting, and Bengali number-to-words. Zero runtime dependencies. ESM and CommonJS, with TypeScript types.

```bash
npm install bangla-digits
```

```ts
import {
  toBanglaDigits,
  formatBanglaNumber,
  formatTaka,
  numberToBanglaWords,
  takaToBanglaWords,
  parseBanglaNumber,
} from "bangla-digits";

toBanglaDigits("Room 12, bill 2500.50");
// "Room ১২, bill ২৫০০.৫০"

formatBanglaNumber(1234567.89, { digits: "bn", decimals: 2 });
// "১২,৩৪,৫৬৭.৮৯"

formatTaka("1234567.5");
// "৳১২,৩৪,৫৬৭.৫০"

numberToBanglaWords(125000); // "এক লাখ পঁচিশ হাজার"
numberToBanglaWords(10000000); // "এক কোটি"
numberToBanglaWords(29); // "উনত্রিশ"

takaToBanglaWords("125000.50");
// "এক লাখ পঁচিশ হাজার টাকা পঞ্চাশ পয়সা"

parseBanglaNumber("৳১,২৫,০০০.৫০"); // 125000.5
```

`digits` is `'bn'` (default) or `'en'`. `formatTaka` accepts `symbol: '৳' | 'BDT' | 'টাকা'`. Pass a string or `bigint` when an integer must stay exact past `Number.MAX_SAFE_INTEGER`.

Number words use everyday Bangladesh spelling: বিশ, লাখ, একশো. 29 is উনত্রিশ, 39 is উনচল্লিশ, 79 is উনআশি, and 0 is শূন্য. From one কোটি upward, the count of crores is spelled out, so one শত কোটি (`10^9`) is একশো কোটি.

Maintained by [Md. Jehadur Rahman Emran](https://jehadurre.me). MIT licensed.
