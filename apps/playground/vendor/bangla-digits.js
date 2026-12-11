// src/core.ts
var EN_DIGITS = "0123456789";
var BN_DIGITS = "\u09E6\u09E7\u09E8\u09E9\u09EA\u09EB\u09EC\u09ED\u09EE\u09EF";
var NUMERIC = /^[+-]?(?:\d+\.?\d*|\.\d+)$/;
function mapDigits(text, from, to) {
  let out = "";
  for (const ch of text) {
    const index = from.indexOf(ch);
    out += index === -1 ? ch : to.charAt(index);
  }
  return out;
}
function toWesternDigitChars(text) {
  return mapDigits(text, BN_DIGITS, EN_DIGITS);
}
function toBanglaDigitChars(text) {
  return mapDigits(text, EN_DIGITS, BN_DIGITS);
}
function textOf(input) {
  if (typeof input === "string") return input.normalize("NFC");
  if (typeof input === "number" || typeof input === "bigint") {
    return formatPlain(parseNumericInput(input));
  }
  throw new TypeError("Expected a string, number, or bigint");
}
function toBanglaDigits(input) {
  return toBanglaDigitChars(textOf(input));
}
function toWesternDigits(input) {
  return toWesternDigitChars(textOf(input));
}
function parseNumericInput(input) {
  if (typeof input === "bigint") return fromIntegerString(input.toString());
  if (typeof input === "number") return fromNumber(input);
  if (typeof input === "string") return fromString(input);
  throw new TypeError("Expected a string, number, or bigint");
}
function fromIntegerString(raw) {
  const negative = raw.startsWith("-");
  const digits = (negative ? raw.slice(1) : raw).replace(/^0+/, "") || "0";
  return { sign: negative && digits !== "0" ? -1 : 1, int: digits, frac: "" };
}
function fromNumber(value) {
  if (!Number.isFinite(value)) throw new TypeError("Expected a finite number");
  if (value === 0) return { sign: 1, int: "0", frac: "" };
  const negative = value < 0;
  const abs = Math.abs(value);
  const text = Number.isSafeInteger(abs) ? abs.toString() : Number.isInteger(abs) ? expandExponent(abs.toString()) : trimFraction(expandExponent(abs.toPrecision(15)));
  return splitPlain(text, negative);
}
function fromString(original) {
  let text = original.normalize("NFC").trim();
  if (!text) throw new Error(`Cannot parse number: ${original}`);
  text = text.replace(/৳|টাকা|(?:BDT|Tk)\.?/gi, "");
  text = toWesternDigitChars(text);
  text = text.replace(/[\s\u00A0\u202F,_٬]+/g, "");
  text = text.replace(/\u2212/g, "-");
  if (!text || !NUMERIC.test(text)) throw new Error(`Cannot parse number: ${original}`);
  const negative = text.startsWith("-");
  const body = text.replace(/^[+-]/, "");
  let intPart;
  let frac;
  if (body.startsWith(".")) {
    intPart = "0";
    frac = body.slice(1);
  } else if (body.endsWith(".")) {
    intPart = body.slice(0, -1);
    frac = "";
  } else if (body.includes(".")) {
    const dot = body.indexOf(".");
    intPart = body.slice(0, dot);
    frac = body.slice(dot + 1);
  } else {
    intPart = body;
    frac = "";
  }
  intPart = intPart.replace(/^0+/, "") || "0";
  frac = frac.replace(/0+$/, "");
  const zero = intPart === "0" && frac === "";
  return { sign: negative && !zero ? -1 : 1, int: intPart, frac };
}
function expandExponent(value) {
  const match = /^(\d+(?:\.\d+)?)[eE]([+-]?\d+)$/.exec(value);
  if (!match) return value;
  const base = match[1] ?? "";
  const exp = Number(match[2]);
  const dot = base.indexOf(".");
  const whole = dot === -1 ? base : base.slice(0, dot);
  const fraction = dot === -1 ? "" : base.slice(dot + 1);
  const digits = `${whole}${fraction}`;
  const point = whole.length + exp;
  if (point <= 0) return `0.${"0".repeat(-point)}${digits}`;
  if (point >= digits.length) return `${digits}${"0".repeat(point - digits.length)}`;
  return `${digits.slice(0, point)}.${digits.slice(point)}`;
}
function trimFraction(plain) {
  if (!plain.includes(".")) return plain.replace(/^0+(?=\d)/, "") || "0";
  const dot = plain.indexOf(".");
  const intPart = plain.slice(0, dot).replace(/^0+(?=\d)/, "") || "0";
  const frac = plain.slice(dot + 1).replace(/0+$/, "");
  return frac ? `${intPart}.${frac}` : intPart;
}
function splitPlain(plain, negative) {
  const cleaned = trimFraction(plain);
  const dot = cleaned.indexOf(".");
  if (dot === -1) {
    const intPart2 = cleaned.replace(/^0+/, "") || "0";
    return { sign: negative && intPart2 !== "0" ? -1 : 1, int: intPart2, frac: "" };
  }
  const intPart = cleaned.slice(0, dot).replace(/^0+/, "") || "0";
  const frac = cleaned.slice(dot + 1);
  const zero = intPart === "0" && frac === "";
  return { sign: negative && !zero ? -1 : 1, int: intPart, frac };
}
function formatPlain(parts) {
  const body = parts.frac ? `${parts.int}.${parts.frac}` : parts.int;
  return parts.sign < 0 ? `-${body}` : body;
}
function readDecimals(decimals) {
  if (decimals === void 0) return void 0;
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 20) {
    throw new RangeError("decimals must be an integer from 0 to 20");
  }
  return decimals;
}
function normalizeDigits(digits) {
  if (digits === void 0) return "bn";
  if (digits === "bn" || digits === "en") return digits;
  throw new TypeError('digits must be "bn" or "en"');
}
function normalizeSymbol(symbol) {
  if (symbol === void 0) return "\u09F3";
  if (symbol === "\u09F3" || symbol === "BDT" || symbol === "\u099F\u09BE\u0995\u09BE") return symbol;
  throw new TypeError('symbol must be "\u09F3", "BDT", or "\u099F\u09BE\u0995\u09BE"');
}
function addOne(digits) {
  const chars = digits.split("");
  let carry = 1;
  for (let i = chars.length - 1; i >= 0 && carry; i -= 1) {
    const sum = (chars[i] ?? "0").charCodeAt(0) - 48 + carry;
    chars[i] = String(sum % 10);
    carry = Math.floor(sum / 10);
  }
  if (carry) chars.unshift("1");
  return chars.join("");
}
function roundParts(parts, places) {
  const frac = parts.frac;
  if (frac.length <= places) {
    return zeroFix(parts.sign, parts.int, frac.padEnd(places, "0"));
  }
  const kept = frac.slice(0, places);
  const next = frac.charCodeAt(places) - 48;
  if (next < 5) return zeroFix(parts.sign, parts.int, kept);
  const added = addOne(`${parts.int}${kept}`);
  if (places === 0) {
    return zeroFix(parts.sign, added.replace(/^0+/, "") || "0", "");
  }
  const outFrac = added.slice(-places).padStart(places, "0");
  const outInt = added.slice(0, -places).replace(/^0+/, "") || "0";
  return zeroFix(parts.sign, outInt, outFrac);
}
function zeroFix(sign, intPart, frac) {
  const zero = intPart === "0" && /^0*$/.test(frac);
  return { sign: zero ? 1 : sign, int: intPart, frac };
}
function groupIndian(intPart) {
  if (intPart.length <= 3) return intPart;
  const head = intPart.slice(0, -3);
  const tail = intPart.slice(-3);
  const groups = [];
  for (let i = head.length; i > 0; i -= 2) {
    groups.unshift(head.slice(Math.max(0, i - 2), i));
  }
  return `${groups.join(",")},${tail}`;
}
function formatGrouped(parts, digits) {
  const grouped = groupIndian(parts.int);
  const body = parts.frac ? `${grouped}.${parts.frac}` : grouped;
  const signed = parts.sign < 0 ? `-${body}` : body;
  return digits === "bn" ? toBanglaDigitChars(signed) : signed;
}

// src/format.ts
function formatBanglaNumber(input, options) {
  const opts = options ?? {};
  const digits = normalizeDigits(opts.digits);
  const places = readDecimals(opts.decimals);
  const parsed = parseNumericInput(input);
  const parts = places === void 0 ? parsed : roundParts(parsed, places);
  return formatGrouped(parts, digits);
}
function formatTaka(amount, options) {
  const opts = options ?? {};
  const digits = normalizeDigits(opts.digits);
  const symbol = normalizeSymbol(opts.symbol);
  const parts = roundParts(parseNumericInput(amount), 2);
  const amountText = formatGrouped({ ...parts, sign: 1 }, digits);
  const body = symbol === "\u09F3" ? `\u09F3${amountText}` : symbol === "BDT" ? `BDT ${amountText}` : `${amountText} \u099F\u09BE\u0995\u09BE`;
  return parts.sign < 0 ? `-${body}` : body;
}

// src/words.ts
var BELOW_100 = [
  "\u09B6\u09C2\u09A8\u09CD\u09AF",
  "\u098F\u0995",
  "\u09A6\u09C1\u0987",
  "\u09A4\u09BF\u09A8",
  "\u099A\u09BE\u09B0",
  "\u09AA\u09BE\u0981\u099A",
  "\u099B\u09AF\u09BC",
  "\u09B8\u09BE\u09A4",
  "\u0986\u099F",
  "\u09A8\u09AF\u09BC",
  "\u09A6\u09B6",
  "\u098F\u0997\u09BE\u09B0\u09CB",
  "\u09AC\u09BE\u09B0\u09CB",
  "\u09A4\u09C7\u09B0\u09CB",
  "\u099A\u09CC\u09A6\u09CD\u09A6",
  "\u09AA\u09A8\u09C7\u09B0\u09CB",
  "\u09B7\u09CB\u09B2\u09CB",
  "\u09B8\u09A4\u09C7\u09B0\u09CB",
  "\u0986\u09A0\u09BE\u09B0\u09CB",
  "\u0989\u09A8\u09BF\u09B6",
  "\u09AC\u09BF\u09B6",
  "\u098F\u0995\u09C1\u09B6",
  "\u09AC\u09BE\u0987\u09B6",
  "\u09A4\u09C7\u0987\u09B6",
  "\u099A\u09AC\u09CD\u09AC\u09BF\u09B6",
  "\u09AA\u0981\u099A\u09BF\u09B6",
  "\u099B\u09BE\u09AC\u09CD\u09AC\u09BF\u09B6",
  "\u09B8\u09BE\u09A4\u09BE\u09B6",
  "\u0986\u099F\u09BE\u09B6",
  "\u0989\u09A8\u09A4\u09CD\u09B0\u09BF\u09B6",
  "\u09A4\u09CD\u09B0\u09BF\u09B6",
  "\u098F\u0995\u09A4\u09CD\u09B0\u09BF\u09B6",
  "\u09AC\u09A4\u09CD\u09B0\u09BF\u09B6",
  "\u09A4\u09C7\u09A4\u09CD\u09B0\u09BF\u09B6",
  "\u099A\u09CC\u09A4\u09CD\u09B0\u09BF\u09B6",
  "\u09AA\u0981\u09AF\u09BC\u09A4\u09CD\u09B0\u09BF\u09B6",
  "\u099B\u09A4\u09CD\u09B0\u09BF\u09B6",
  "\u09B8\u09BE\u0981\u0987\u09A4\u09CD\u09B0\u09BF\u09B6",
  "\u0986\u099F\u09A4\u09CD\u09B0\u09BF\u09B6",
  "\u0989\u09A8\u099A\u09B2\u09CD\u09B2\u09BF\u09B6",
  "\u099A\u09B2\u09CD\u09B2\u09BF\u09B6",
  "\u098F\u0995\u099A\u09B2\u09CD\u09B2\u09BF\u09B6",
  "\u09AC\u09BF\u09AF\u09BC\u09BE\u09B2\u09CD\u09B2\u09BF\u09B6",
  "\u09A4\u09C7\u09A4\u09BE\u09B2\u09CD\u09B2\u09BF\u09B6",
  "\u099A\u09C1\u09AF\u09BC\u09BE\u09B2\u09CD\u09B2\u09BF\u09B6",
  "\u09AA\u0981\u09AF\u09BC\u09A4\u09BE\u09B2\u09CD\u09B2\u09BF\u09B6",
  "\u099B\u09C7\u099A\u09B2\u09CD\u09B2\u09BF\u09B6",
  "\u09B8\u09BE\u09A4\u099A\u09B2\u09CD\u09B2\u09BF\u09B6",
  "\u0986\u099F\u099A\u09B2\u09CD\u09B2\u09BF\u09B6",
  "\u0989\u09A8\u09AA\u099E\u09CD\u099A\u09BE\u09B6",
  "\u09AA\u099E\u09CD\u099A\u09BE\u09B6",
  "\u098F\u0995\u09BE\u09A8\u09CD\u09A8",
  "\u09AC\u09BE\u09B9\u09BE\u09A8\u09CD\u09A8",
  "\u09A4\u09BF\u09AA\u09CD\u09AA\u09BE\u09A8\u09CD\u09A8",
  "\u099A\u09C1\u09AF\u09BC\u09BE\u09A8\u09CD\u09A8",
  "\u09AA\u099E\u09CD\u099A\u09BE\u09A8\u09CD\u09A8",
  "\u099B\u09BE\u09AA\u09CD\u09AA\u09BE\u09A8\u09CD\u09A8",
  "\u09B8\u09BE\u09A4\u09BE\u09A8\u09CD\u09A8",
  "\u0986\u099F\u09BE\u09A8\u09CD\u09A8",
  "\u0989\u09A8\u09B7\u09BE\u099F",
  "\u09B7\u09BE\u099F",
  "\u098F\u0995\u09B7\u099F\u09CD\u099F\u09BF",
  "\u09AC\u09BE\u09B7\u099F\u09CD\u099F\u09BF",
  "\u09A4\u09C7\u09B7\u099F\u09CD\u099F\u09BF",
  "\u099A\u09CC\u09B7\u099F\u09CD\u099F\u09BF",
  "\u09AA\u0981\u09AF\u09BC\u09B7\u099F\u09CD\u099F\u09BF",
  "\u099B\u09C7\u09B7\u099F\u09CD\u099F\u09BF",
  "\u09B8\u09BE\u09A4\u09B7\u099F\u09CD\u099F\u09BF",
  "\u0986\u099F\u09B7\u099F\u09CD\u099F\u09BF",
  "\u0989\u09A8\u09B8\u09A4\u09CD\u09A4\u09B0",
  "\u09B8\u09A4\u09CD\u09A4\u09B0",
  "\u098F\u0995\u09BE\u09A4\u09CD\u09A4\u09B0",
  "\u09AC\u09BE\u09B9\u09BE\u09A4\u09CD\u09A4\u09B0",
  "\u09A4\u09BF\u09AF\u09BC\u09BE\u09A4\u09CD\u09A4\u09B0",
  "\u099A\u09C1\u09AF\u09BC\u09BE\u09A4\u09CD\u09A4\u09B0",
  "\u09AA\u0981\u099A\u09BE\u09A4\u09CD\u09A4\u09B0",
  "\u099B\u09BF\u09AF\u09BC\u09BE\u09A4\u09CD\u09A4\u09B0",
  "\u09B8\u09BE\u09A4\u09BE\u09A4\u09CD\u09A4\u09B0",
  "\u0986\u099F\u09BE\u09A4\u09CD\u09A4\u09B0",
  "\u0989\u09A8\u0986\u09B6\u09BF",
  "\u0986\u09B6\u09BF",
  "\u098F\u0995\u09BE\u09B6\u09BF",
  "\u09AC\u09BF\u09B0\u09BE\u09B6\u09BF",
  "\u09A4\u09BF\u09B0\u09BE\u09B6\u09BF",
  "\u099A\u09C1\u09B0\u09BE\u09B6\u09BF",
  "\u09AA\u0981\u099A\u09BE\u09B6\u09BF",
  "\u099B\u09BF\u09AF\u09BC\u09BE\u09B6\u09BF",
  "\u09B8\u09BE\u09A4\u09BE\u09B6\u09BF",
  "\u0986\u099F\u09BE\u09B6\u09BF",
  "\u0989\u09A8\u09A8\u09AC\u09CD\u09AC\u0987",
  "\u09A8\u09AC\u09CD\u09AC\u0987",
  "\u098F\u0995\u09BE\u09A8\u09AC\u09CD\u09AC\u0987",
  "\u09AC\u09BF\u09B0\u09BE\u09A8\u09AC\u09CD\u09AC\u0987",
  "\u09A4\u09BF\u09B0\u09BE\u09A8\u09AC\u09CD\u09AC\u0987",
  "\u099A\u09C1\u09B0\u09BE\u09A8\u09AC\u09CD\u09AC\u0987",
  "\u09AA\u0981\u099A\u09BE\u09A8\u09AC\u09CD\u09AC\u0987",
  "\u099B\u09BF\u09AF\u09BC\u09BE\u09A8\u09AC\u09CD\u09AC\u0987",
  "\u09B8\u09BE\u09A4\u09BE\u09A8\u09AC\u09CD\u09AC\u0987",
  "\u0986\u099F\u09BE\u09A8\u09AC\u09CD\u09AC\u0987",
  "\u09A8\u09BF\u09B0\u09BE\u09A8\u09AC\u09CD\u09AC\u0987"
];
var POISHA = "\u09AA\u09AF\u09BC\u09B8\u09BE";
function wordBelow100(value) {
  const word = BELOW_100[value];
  if (word === void 0) throw new RangeError(`Expected a number from 0 to 99, received ${value}`);
  return word;
}
function threeDigits(value) {
  if (value <= 0) return "";
  if (value < 100) return wordBelow100(value);
  const hundreds = Math.floor(value / 100);
  const rest = value % 100;
  const head = `${wordBelow100(hundreds)}\u09B6\u09CB`;
  return rest === 0 ? head : `${head} ${wordBelow100(rest)}`;
}
function belowCrore(digits) {
  const padded = digits.padStart(7, "0");
  const lakh = Number(padded.slice(0, 2));
  const thousand = Number(padded.slice(2, 4));
  const last = Number(padded.slice(4));
  const parts = [];
  if (lakh > 0) parts.push(`${wordBelow100(lakh)} \u09B2\u09BE\u0996`);
  if (thousand > 0) parts.push(`${wordBelow100(thousand)} \u09B9\u09BE\u099C\u09BE\u09B0`);
  const tail = threeDigits(last);
  if (tail) parts.push(tail);
  return parts.join(" ");
}
function integerToWords(digits) {
  const value = digits.replace(/^0+/, "") || "0";
  if (value === "0") return wordBelow100(0);
  if (value.length <= 7) return belowCrore(value);
  const crore = value.slice(0, -7).replace(/^0+/, "") || "0";
  const rest = value.slice(-7).replace(/^0+/, "");
  const parts = [`${integerToWords(crore)} \u0995\u09CB\u099F\u09BF`];
  if (rest) {
    const tail = belowCrore(rest);
    if (tail) parts.push(tail);
  }
  return parts.join(" ");
}
function numberToBanglaWords(input) {
  const parts = parseNumericInput(input);
  let text = integerToWords(parts.int);
  if (parts.frac) {
    const fraction = [...parts.frac].map((digit) => wordBelow100(Number(digit))).join(" ");
    text = `${text} \u09A6\u09B6\u09AE\u09BF\u0995 ${fraction}`;
  }
  if (parts.sign < 0) text = `\u098B\u09A3\u09BE\u09A4\u09CD\u09AE\u0995 ${text}`;
  return text.normalize("NFC");
}
function takaToBanglaWords(amount) {
  const parts = roundParts(parseNumericInput(amount), 2);
  const taka = integerToWords(parts.int);
  const poisha = Number(parts.frac);
  let text = poisha === 0 ? `${taka} \u099F\u09BE\u0995\u09BE` : `${taka} \u099F\u09BE\u0995\u09BE ${integerToWords(String(poisha))} ${POISHA}`;
  if (parts.sign < 0) text = `\u098B\u09A3\u09BE\u09A4\u09CD\u09AE\u0995 ${text}`;
  return text.normalize("NFC");
}

// src/parse.ts
function parseBanglaNumber(input) {
  if (typeof input !== "string") throw new TypeError("Expected a string");
  if (!input.trim()) throw new Error("Cannot parse an empty string");
  return Number(formatPlain(parseNumericInput(input)));
}
export {
  formatBanglaNumber,
  formatTaka,
  numberToBanglaWords,
  parseBanglaNumber,
  takaToBanglaWords,
  toBanglaDigits,
  toWesternDigits
};
