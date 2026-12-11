part of '../bangla_digits.dart';

/// Bangladesh everyday orthography: বিশ, লাখ, and একশো.
/// Counts at and above one কোটি are spelled in কোটি, so 10^9 is একশো কোটি.
const _below100 = <String>[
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

const _poisha = 'পয়সা';

String _wordBelow100(int value) {
  if (value < 0 || value >= _below100.length) {
    throw RangeError('Expected a number from 0 to 99, received $value');
  }
  return _below100[value];
}

String _threeDigits(int value) {
  if (value <= 0) return '';
  if (value < 100) return _wordBelow100(value);
  final hundreds = value ~/ 100;
  final rest = value % 100;
  final head = '${_wordBelow100(hundreds)}শো';
  return rest == 0 ? head : '$head ${_wordBelow100(rest)}';
}

String _belowCrore(String digits) {
  final padded = digits.padLeft(7, '0');
  final lakh = int.parse(padded.substring(0, 2));
  final thousand = int.parse(padded.substring(2, 4));
  final last = int.parse(padded.substring(4));
  final parts = <String>[];
  if (lakh > 0) parts.add('${_wordBelow100(lakh)} লাখ');
  if (thousand > 0) parts.add('${_wordBelow100(thousand)} হাজার');
  final tail = _threeDigits(last);
  if (tail.isNotEmpty) parts.add(tail);
  return parts.join(' ');
}

String _integerToWords(String digits) {
  var value = digits.replaceFirst(RegExp(r'^0+'), '');
  if (value.isEmpty) value = '0';
  if (value == '0') return _wordBelow100(0);
  if (value.length <= 7) return _belowCrore(value);
  var crore =
      value.substring(0, value.length - 7).replaceFirst(RegExp(r'^0+'), '');
  if (crore.isEmpty) crore = '0';
  final rest =
      value.substring(value.length - 7).replaceFirst(RegExp(r'^0+'), '');
  final parts = <String>['${_integerToWords(crore)} কোটি'];
  if (rest.isNotEmpty) {
    final tail = _belowCrore(rest);
    if (tail.isNotEmpty) parts.add(tail);
  }
  return parts.join(' ');
}

/// Spells [input] in Bengali.
///
/// The fraction is read digit by digit after দশমিক. Trailing zeros are
/// ignored, so `"1.50"` and `1.5` are both `এক দশমিক পাঁচ`. Negatives are
/// prefixed with ঋণাত্মক.
///
/// ```dart
/// numberToBanglaWords(125000); // এক লাখ পঁচিশ হাজার
/// numberToBanglaWords(10000000); // এক কোটি
/// numberToBanglaWords(29); // উনত্রিশ
/// ```
String numberToBanglaWords(Object input) {
  final parts = _parseNumericInput(input);
  var text = _integerToWords(parts.whole);
  if (parts.frac.isNotEmpty) {
    final fraction = parts.frac
        .split('')
        .map((digit) => _wordBelow100(int.parse(digit)))
        .join(' ');
    text = '$text দশমিক $fraction';
  }
  if (parts.sign < 0) text = 'ঋণাত্মক $text';
  return _normalizeBengali(text);
}

/// Spells a taka amount for an invoice or cheque.
///
/// The amount is rounded half away from zero to the nearest poisha.
/// A zero poisha part is omitted.
///
/// ```dart
/// takaToBanglaWords('125000.50'); // এক লাখ পঁচিশ হাজার টাকা পঞ্চাশ পয়সা
/// ```
String takaToBanglaWords(Object amount) {
  final parts = _roundParts(_parseNumericInput(amount), 2);
  final taka = _integerToWords(parts.whole);
  final poisha = int.parse(parts.frac);
  var text = poisha == 0
      ? '$taka টাকা'
      : '$taka টাকা ${_integerToWords('$poisha')} $_poisha';
  if (parts.sign < 0) text = 'ঋণাত্মক $text';
  return _normalizeBengali(text);
}
