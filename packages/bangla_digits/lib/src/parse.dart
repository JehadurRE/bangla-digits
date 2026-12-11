part of '../bangla_digits.dart';

/// Parses a Bengali or Western formatted number into a [double].
///
/// Accepts grouping commas, spaces, an ASCII or Unicode minus, an optional
/// leading `+`, and the currency markers `৳`, `টাকা`, `BDT`, and `Tk`.
/// Integers beyond 2^53 − 1 are returned as the nearest double.
/// Throws if [input] is empty or not a single number.
///
/// ```dart
/// parseBanglaNumber('৳১২,৩৪,৫৬৭.৫০'); // 1234567.5
/// ```
double parseBanglaNumber(String input) {
  if (input.trim().isEmpty) {
    throw const FormatException('Cannot parse an empty string');
  }
  return double.parse(_formatPlain(_parseNumericInput(input)));
}
