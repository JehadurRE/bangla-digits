part of '../bangla_digits.dart';

const _enDigits = '0123456789';
const _bnDigits = '০১২৩৪৫৬৭৮৯';
final _numeric = RegExp(r'^[+-]?(?:\d+\.?\d*|\.\d+)$');
final _currency = RegExp(r'৳|টাকা|(?:BDT|Tk)\.?', caseSensitive: false);
final _separators = RegExp(r'[\s\u00A0\u202F,_٬]+');

class _DecimalParts {
  const _DecimalParts(
      {required this.sign, required this.whole, required this.frac});

  final int sign;
  final String whole;
  final String frac;
}

/// Unicode NFC for the Bengali letters whose canonical decomposition is
/// excluded from recomposition: YYA, RRA, and RHA.
String _normalizeBengali(String text) {
  return text
      .replaceAll('\u09DC', '\u09A1\u09BC')
      .replaceAll('\u09DD', '\u09A2\u09BC')
      .replaceAll('\u09DF', '\u09AF\u09BC');
}

String _mapDigits(String text, String from, String to) {
  final buffer = StringBuffer();
  for (final rune in text.runes) {
    final ch = String.fromCharCode(rune);
    final index = from.indexOf(ch);
    buffer.write(index == -1 ? ch : to[index]);
  }
  return buffer.toString();
}

String _toWesternDigitChars(String text) =>
    _mapDigits(text, _bnDigits, _enDigits);

String _toBanglaDigitChars(String text) =>
    _mapDigits(text, _enDigits, _bnDigits);

String _textOf(Object input) {
  if (input is String) return _normalizeBengali(input);
  if (input is num || input is BigInt) {
    return _formatPlain(_parseNumericInput(input));
  }
  throw ArgumentError('Expected a string, number, or bigint');
}

/// Converts Western digits `0-9` to Bengali digits `০-৯`.
///
/// Surrounding text, signs, decimal points, and commas are preserved.
/// A [num] or [BigInt] is stringified first; a [String] is converted in place.
String toBanglaDigits(Object input) => _toBanglaDigitChars(_textOf(input));

/// Converts Bengali digits `০-৯` to Western digits `0-9`.
///
/// Surrounding text, signs, decimal points, and commas are preserved.
String toWesternDigits(Object input) => _toWesternDigitChars(_textOf(input));

_DecimalParts _parseNumericInput(Object input) {
  if (input is BigInt) return _fromIntegerString(input.toString());
  if (input is int) return _fromIntegerString(input.toString());
  if (input is double) return _fromDouble(input);
  if (input is String) return _fromString(input);
  throw ArgumentError('Expected a string, number, or bigint');
}

_DecimalParts _fromIntegerString(String raw) {
  final negative = raw.startsWith('-');
  final digits =
      (negative ? raw.substring(1) : raw).replaceFirst(RegExp(r'^0+'), '');
  final whole = digits.isEmpty ? '0' : digits;
  return _DecimalParts(
      sign: negative && whole != '0' ? -1 : 1, whole: whole, frac: '');
}

_DecimalParts _fromDouble(double value) {
  if (!value.isFinite) throw ArgumentError('Expected a finite number');
  if (value == 0) return const _DecimalParts(sign: 1, whole: '0', frac: '');
  final negative = value < 0;
  final abs = value.abs();
  final String text;
  if (_isSafeInteger(abs)) {
    text = _stripPointZero(abs.toString());
  } else if (abs == abs.truncateToDouble()) {
    text = _expandExponent(_stripPointZero(abs.toString()));
  } else {
    text = _trimFraction(_expandExponent(abs.toStringAsPrecision(15)));
  }
  return _splitPlain(text, negative);
}

bool _isSafeInteger(double value) {
  if (value != value.truncateToDouble()) return false;
  return value.abs() <= 9007199254740991;
}

String _stripPointZero(String value) {
  return value.endsWith('.0') ? value.substring(0, value.length - 2) : value;
}

_DecimalParts _fromString(String original) {
  var text = original.trim();
  if (text.isEmpty) throw FormatException('Cannot parse number: $original');
  text = _normalizeBengali(text);
  text = text.replaceAll(_currency, '');
  text = _toWesternDigitChars(text);
  text = text.replaceAll(_separators, '');
  text = text.replaceAll('\u2212', '-');
  if (text.isEmpty || !_numeric.hasMatch(text)) {
    throw FormatException('Cannot parse number: $original');
  }

  final negative = text.startsWith('-');
  final body = text.replaceFirst(RegExp(r'^[+-]'), '');
  String whole;
  String frac;
  if (body.startsWith('.')) {
    whole = '0';
    frac = body.substring(1);
  } else if (body.endsWith('.')) {
    whole = body.substring(0, body.length - 1);
    frac = '';
  } else if (body.contains('.')) {
    final dot = body.indexOf('.');
    whole = body.substring(0, dot);
    frac = body.substring(dot + 1);
  } else {
    whole = body;
    frac = '';
  }
  whole = whole.replaceFirst(RegExp(r'^0+'), '');
  if (whole.isEmpty) whole = '0';
  frac = frac.replaceFirst(RegExp(r'0+$'), '');
  final zero = whole == '0' && frac.isEmpty;
  return _DecimalParts(
      sign: negative && !zero ? -1 : 1, whole: whole, frac: frac);
}

String _expandExponent(String value) {
  final match = RegExp(r'^(\d+(?:\.\d+)?)[eE]([+-]?\d+)$').firstMatch(value);
  if (match == null) return value;
  final base = match.group(1)!;
  final exp = int.parse(match.group(2)!);
  final dot = base.indexOf('.');
  final intDigits = dot == -1 ? base : base.substring(0, dot);
  final fraction = dot == -1 ? '' : base.substring(dot + 1);
  final digits = '$intDigits$fraction';
  final point = intDigits.length + exp;
  if (point <= 0) return '0.${'0' * -point}$digits';
  if (point >= digits.length) return '$digits${'0' * (point - digits.length)}';
  return '${digits.substring(0, point)}.${digits.substring(point)}';
}

String _trimFraction(String plain) {
  if (!plain.contains('.')) {
    final stripped = plain.replaceFirst(RegExp(r'^0+(?=\d)'), '');
    return stripped.isEmpty ? '0' : stripped;
  }
  final dot = plain.indexOf('.');
  var whole = plain.substring(0, dot).replaceFirst(RegExp(r'^0+(?=\d)'), '');
  if (whole.isEmpty) whole = '0';
  final frac = plain.substring(dot + 1).replaceFirst(RegExp(r'0+$'), '');
  return frac.isEmpty ? whole : '$whole.$frac';
}

_DecimalParts _splitPlain(String plain, bool negative) {
  final cleaned = _trimFraction(plain);
  final dot = cleaned.indexOf('.');
  if (dot == -1) {
    var whole = cleaned.replaceFirst(RegExp(r'^0+'), '');
    if (whole.isEmpty) whole = '0';
    return _DecimalParts(
        sign: negative && whole != '0' ? -1 : 1, whole: whole, frac: '');
  }
  var whole = cleaned.substring(0, dot).replaceFirst(RegExp(r'^0+'), '');
  if (whole.isEmpty) whole = '0';
  final frac = cleaned.substring(dot + 1);
  final zero = whole == '0' && frac.isEmpty;
  return _DecimalParts(
      sign: negative && !zero ? -1 : 1, whole: whole, frac: frac);
}

String _formatPlain(_DecimalParts parts) {
  final body =
      parts.frac.isEmpty ? parts.whole : '${parts.whole}.${parts.frac}';
  return parts.sign < 0 ? '-$body' : body;
}

int? _readDecimals(int? decimals) {
  if (decimals == null) return null;
  if (decimals < 0 || decimals > 20) {
    throw ArgumentError('decimals must be an integer from 0 to 20');
  }
  return decimals;
}

String _normalizeDigits(String digits) {
  if (digits == 'bn' || digits == 'en') return digits;
  throw ArgumentError('digits must be "bn" or "en"');
}

String _normalizeSymbol(String symbol) {
  if (symbol == '৳' || symbol == 'BDT' || symbol == 'টাকা') return symbol;
  throw ArgumentError('symbol must be "৳", "BDT", or "টাকা"');
}

String _addOne(String digits) {
  final chars = digits.split('');
  var carry = 1;
  for (var i = chars.length - 1; i >= 0 && carry != 0; i -= 1) {
    final sum = chars[i].codeUnitAt(0) - 48 + carry;
    chars[i] = String.fromCharCode(48 + (sum % 10));
    carry = sum ~/ 10;
  }
  if (carry != 0) chars.insert(0, '1');
  return chars.join();
}

_DecimalParts _roundParts(_DecimalParts parts, int places) {
  final frac = parts.frac;
  if (frac.length <= places) {
    return _zeroFix(parts.sign, parts.whole, frac.padRight(places, '0'));
  }
  final kept = frac.substring(0, places);
  final next = frac.codeUnitAt(places) - 48;
  if (next < 5) return _zeroFix(parts.sign, parts.whole, kept);
  final added = _addOne('${parts.whole}$kept');
  if (places == 0) {
    var whole = added.replaceFirst(RegExp(r'^0+'), '');
    if (whole.isEmpty) whole = '0';
    return _zeroFix(parts.sign, whole, '');
  }
  final outFrac = added.substring(added.length - places).padLeft(places, '0');
  var outWhole = added
      .substring(0, added.length - places)
      .replaceFirst(RegExp(r'^0+'), '');
  if (outWhole.isEmpty) outWhole = '0';
  return _zeroFix(parts.sign, outWhole, outFrac);
}

_DecimalParts _zeroFix(int sign, String whole, String frac) {
  final zero = whole == '0' && RegExp(r'^0*$').hasMatch(frac);
  return _DecimalParts(sign: zero ? 1 : sign, whole: whole, frac: frac);
}

String _groupIndian(String intPart) {
  if (intPart.length <= 3) return intPart;
  final head = intPart.substring(0, intPart.length - 3);
  final tail = intPart.substring(intPart.length - 3);
  final groups = <String>[];
  for (var i = head.length; i > 0; i -= 2) {
    final start = i - 2 < 0 ? 0 : i - 2;
    groups.insert(0, head.substring(start, i));
  }
  return '${groups.join(',')},$tail';
}

String _formatGrouped(_DecimalParts parts, String digits) {
  final grouped = _groupIndian(parts.whole);
  final body = parts.frac.isEmpty ? grouped : '$grouped.${parts.frac}';
  final signed = parts.sign < 0 ? '-$body' : body;
  return digits == 'bn' ? _toBanglaDigitChars(signed) : signed;
}
