part of '../bangla_digits.dart';

/// Formats [input] with South Asian / Bangla grouping (`12,34,567.89`).
///
/// [digits] is `bn` (default) or `en`. [decimals], when set, is the number of
/// fraction digits after rounding half away from zero. Omit it to keep
/// significant fraction digits and drop trailing zeros.
///
/// Strings may contain Bengali or Western digits, grouping commas, spaces,
/// and the currency markers `৳`, `টাকা`, `BDT`, or `Tk`. [int], [double], and
/// [BigInt] are accepted. Integers above 2^53 − 1 stay exact for [int] and
/// [BigInt]; a [double] has the usual binary precision.
String formatBanglaNumber(
  Object input, {
  String digits = 'bn',
  int? decimals,
}) {
  final script = _normalizeDigits(digits);
  final places = _readDecimals(decimals);
  final parsed = _parseNumericInput(input);
  final parts = places == null ? parsed : _roundParts(parsed, places);
  return _formatGrouped(parts, script);
}

/// Formats [amount] as Bangladeshi Taka with two decimal places.
///
/// [symbol] is `৳` (prefixed, the default), `BDT` (prefixed with a space),
/// or `টাকা` (written after the amount). A negative sign comes first.
///
/// ```dart
/// formatTaka(1234567.5); // ৳১২,৩৪,৫৬৭.৫০
/// ```
String formatTaka(
  Object amount, {
  String digits = 'bn',
  String symbol = '৳',
}) {
  final script = _normalizeDigits(digits);
  final marker = _normalizeSymbol(symbol);
  final parts = _roundParts(_parseNumericInput(amount), 2);
  final amountText = _formatGrouped(
    _DecimalParts(sign: 1, whole: parts.whole, frac: parts.frac),
    script,
  );
  final body = switch (marker) {
    '৳' => '৳$amountText',
    'BDT' => 'BDT $amountText',
    _ => '$amountText টাকা',
  };
  return parts.sign < 0 ? '-$body' : body;
}
