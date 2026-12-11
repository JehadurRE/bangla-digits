import 'dart:convert';
import 'dart:io';

import 'package:bangla_digits/bangla_digits.dart';
import 'package:test/test.dart';

void main() {
  final fixture =
      jsonDecode(_fixtureFile().readAsStringSync()) as Map<String, dynamic>;

  for (final name in const [
    'toBanglaDigits',
    'toWesternDigits',
    'formatBanglaNumber',
    'formatTaka',
    'numberToBanglaWords',
    'takaToBanglaWords',
    'parseBanglaNumber',
  ]) {
    final cases =
        (fixture[name]! as List<dynamic>).cast<Map<String, dynamic>>();
    group(name, () {
      for (final entry in cases) {
        if (entry['only'] == 'js') continue;
        test(_title(name, entry), () {
          expect(_run(name, entry), entry['out']);
        });
      }
    });
  }

  final errors =
      (fixture['errors']! as List<dynamic>).cast<Map<String, dynamic>>();
  group('errors', () {
    for (final entry in errors) {
      if (entry['only'] == 'js') continue;
      final name = entry['fn']! as String;
      test(_title(name, entry), () {
        expect(
          () => _run(name, entry),
          throwsA(
            predicate<Object>((error) => _message(error) == entry['error']),
          ),
        );
      });
    }
  });

  final below100 = (fixture['below100']! as List<dynamic>).cast<String>();
  group('numberToBanglaWords 0–99', () {
    for (var n = 0; n < below100.length; n += 1) {
      final word = below100[n];
      test('$n → $word', () {
        expect(numberToBanglaWords(n), word);
        expect(numberToBanglaWords('$n'), word);
      });
    }
  });
}

File _fixtureFile() {
  final candidates = [
    File('../../conformance/cases.json'),
    File('conformance/cases.json'),
  ];
  for (final file in candidates) {
    if (file.existsSync()) return file;
  }
  throw StateError(
      'conformance/cases.json not found from ${Directory.current.path}');
}

Object _materialize(Map<String, dynamic> entry) {
  switch (entry['special']) {
    case 'infinity':
      return double.infinity;
    case '1e21':
      return 1e21;
    case '1e-7':
      return 1e-7;
  }
  if (entry['bigint'] == true) return BigInt.parse('${entry['in']}');
  final input = entry['in'];
  if (input is int) return input;
  if (input is double) return input;
  if (input is String) return input;
  throw ArgumentError('Expected a string, number, or bigint');
}

Object? _run(String name, Map<String, dynamic> entry) {
  final input = _materialize(entry);
  switch (name) {
    case 'toBanglaDigits':
      return toBanglaDigits(input);
    case 'toWesternDigits':
      return toWesternDigits(input);
    case 'formatBanglaNumber':
      return formatBanglaNumber(
        input,
        digits: entry['digits'] as String? ?? 'bn',
        decimals: entry['decimals'] as int?,
      );
    case 'formatTaka':
      return formatTaka(
        input,
        digits: entry['digits'] as String? ?? 'bn',
        symbol: entry['symbol'] as String? ?? '৳',
      );
    case 'numberToBanglaWords':
      return numberToBanglaWords(input);
    case 'takaToBanglaWords':
      return takaToBanglaWords(input);
    case 'parseBanglaNumber':
      return parseBanglaNumber(entry['in']! as String);
    default:
      throw ArgumentError('Unknown function $name');
  }
}

String _title(String name, Map<String, dynamic> entry) {
  final input = entry['special'] ??
      (entry['bigint'] == true ? '${entry['in']}n' : jsonEncode(entry['in']));
  final opts = <String>[
    if (entry.containsKey('digits')) 'digits=${entry['digits']}',
    if (entry.containsKey('decimals')) 'decimals=${entry['decimals']}',
    if (entry.containsKey('symbol')) 'symbol=${entry['symbol']}',
  ];
  final suffix = entry.containsKey('error') ? ' throws' : ' → ${entry['out']}';
  final optText = opts.isEmpty ? '' : ', ${opts.join(', ')}';
  return '$name($input$optText)$suffix';
}

String _message(Object error) {
  return switch (error) {
    ArgumentError(:final message) => '$message',
    FormatException(:final message) => message,
    _ => '',
  };
}
