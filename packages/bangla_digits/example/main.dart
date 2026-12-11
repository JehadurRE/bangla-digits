import 'package:bangla_digits/bangla_digits.dart';

void main() {
  // ignore: avoid_print
  print(toBanglaDigits('Invoice 125000.50'));
  // ignore: avoid_print
  print(formatBanglaNumber(1234567.89, decimals: 2));
  // ignore: avoid_print
  print(formatTaka(1234567.5));
  // ignore: avoid_print
  print(numberToBanglaWords(125000));
  // ignore: avoid_print
  print(numberToBanglaWords(10000000));
  // ignore: avoid_print
  print(takaToBanglaWords('125000.50'));
  // ignore: avoid_print
  print(parseBanglaNumber('৳১,২৫,০০০.৫০'));
}
