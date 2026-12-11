import {
  formatBanglaNumber,
  formatTaka,
  numberToBanglaWords,
  parseBanglaNumber,
  takaToBanglaWords,
  toBanglaDigits,
  toWesternDigits,
} from "./vendor/bangla-digits.js";

const form = document.querySelector("#tool");
const source = document.querySelector("#source");
const decimals = document.querySelector("#decimals");
const note = document.querySelector("#note");
const hero = document.querySelector("#hero");
const fields = {
  taka: document.querySelector("#taka"),
  "taka-words": document.querySelector("#taka-words"),
  bangla: document.querySelector("#bangla"),
  western: document.querySelector("#western"),
  grouped: document.querySelector("#grouped"),
  words: document.querySelector("#words"),
  parsed: document.querySelector("#parsed"),
};

let lastWords = "";

form.addEventListener("submit", (event) => {
  event.preventDefault();
});

source.addEventListener("input", render);
decimals.addEventListener("input", render);
form.addEventListener("change", render);

for (const button of document.querySelectorAll("[data-sample]")) {
  button.addEventListener("click", () => {
    source.value = button.dataset.sample ?? "";
    source.focus();
    render();
  });
}

for (const button of document.querySelectorAll("[data-copy]")) {
  button.addEventListener("click", () => {
    const id = button.dataset.copy;
    const text = fields[id]?.textContent ?? "";
    if (!text) return;
    copyText(text).then(() => {
      const previous = button.textContent;
      button.textContent = "Copied";
      window.setTimeout(() => {
        button.textContent = previous;
      }, 1200);
    });
  });
}

function selected(name) {
  return form.querySelector(`input[name="${name}"]:checked`)?.value ?? "";
}

function readDecimals() {
  const raw = decimals.value.trim();
  if (raw === "") return { decimals: undefined };
  if (!/^\d+$/.test(raw)) {
    return { error: "Decimal places must be a whole number from 0 to 20, or left blank." };
  }
  const value = Number(raw);
  if (value > 20) {
    return { error: "Decimal places must be a whole number from 0 to 20, or left blank." };
  }
  return { decimals: value };
}

function setNumericVisible(visible) {
  hero.hidden = !visible;
  for (const row of document.querySelectorAll("[data-numeric]")) {
    row.hidden = !visible;
  }
}

function write(id, text) {
  const node = fields[id];
  if (node) node.textContent = text;
}

function render() {
  const text = source.value;
  write("bangla", text ? toBanglaDigits(text) : "");
  write("western", text ? toWesternDigits(text) : "");

  if (!text.trim()) {
    note.hidden = false;
    note.textContent = "Type a number, or a sentence that contains digits.";
    setNumericVisible(false);
    return;
  }

  const places = readDecimals();
  if (places.error) {
    note.hidden = false;
    note.textContent = places.error;
    setNumericVisible(false);
    return;
  }

  const digits = selected("digits") === "en" ? "en" : "bn";
  const symbol = selected("symbol");
  let parsed;
  try {
    parsed = parseBanglaNumber(text);
    const grouped =
      places.decimals === undefined
        ? formatBanglaNumber(text, { digits })
        : formatBanglaNumber(text, { digits, decimals: places.decimals });
    const taka = formatTaka(text, { digits, symbol });
    const words = numberToBanglaWords(text);
    const takaWords = takaToBanglaWords(text);
    note.hidden = true;
    note.textContent = "";
    setNumericVisible(true);
    write("grouped", grouped);
    write("words", words);
    write("taka", taka);
    write("taka-words", takaWords);
    write("parsed", String(parsed));
    if (takaWords !== lastWords) {
      lastWords = takaWords;
      fields["taka-words"].classList.remove("settle");
      void fields["taka-words"].offsetWidth;
      fields["taka-words"].classList.add("settle");
    }
  } catch (error) {
    note.hidden = false;
    note.textContent =
      error instanceof Error
        ? `${error.message} Digit conversion still applies to the text above.`
        : "This is not a single number. Digit conversion still applies to the text above.";
    setNumericVisible(false);
  }
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.append(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
}

render();
