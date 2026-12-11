Bengali and Western digit conversion, South Asian lakh-crore formatting, BDT currency formatting, and Bengali number-to-words. Zero runtime dependencies.

```dart
dart pub add bangla_digits
```

```dart
import 'package:bangla_digits/bangla_digits.dart';

toBanglaDigits('Room 12, bill 2500.50');
// Room ১২, bill ২৫০০.৫০

formatBanglaNumber(1234567.89, digits: 'bn', decimals: 2);
// ১২,৩৪,৫৬৭.৮৯

formatTaka(1234567.5);
// ৳১২,৩৪,৫৬৭.৫০

formatTaka(1234567.5, digits: 'en', symbol: 'BDT');
// BDT 12,34,567.50

numberToBanglaWords(125000); // এক লাখ পঁচিশ হাজার
numberToBanglaWords(10000000); // এক কোটি
numberToBanglaWords(29); // উনত্রিশ

takaToBanglaWords('125000.50');
// এক লাখ পঁচিশ হাজার টাকা পঞ্চাশ পয়সা

parseBanglaNumber('৳১,২৫,০০০.৫০'); // 125000.5
```

`digits` is `'bn'` (default) or `'en'`. `formatTaka` accepts `symbol` of `'৳'`, `'BDT'`, or `'টাকা'`. `int` and `BigInt` keep large integers exact. `parseBanglaNumber` returns a `double`.

Number words use everyday Bangladesh spelling: বিশ, লাখ, and একশো. 29 is উনত্রিশ, 39 is উনচল্লিশ, 79 is উনআশি, and 0 is শূন্য. From one কোটি upward, the count of crores is spelled out, so one শত কোটি (`10^9`) is একশো কোটি.

See `example/main.dart` for a short script. Maintained by [Md. Jehadur Rahman Emran](https://jehadurre.me). MIT licensed.
