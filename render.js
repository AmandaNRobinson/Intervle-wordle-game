// Builds the repeated markup: the guess grid, the possible-letter boxes and
// the on-screen keyboard. script.js relies on the classes and nesting here.

const ROWS = 6;
const COLS = 5;
const OPTIONS_PER_BOX = 4;

const LAYOUTS = {
  qwerty: [..."qwertyuiopasdfghjklzxcvbnm"],
  alpha: [..."abcdefghijklmnopqrstuvwxyz"],
};

// Calls makeHtml(1), makeHtml(2), ... makeHtml(count) and joins the results
const repeat = (count, makeHtml) =>
  Array.from({ length: count }, (_, i) => makeHtml(i + 1)).join("");

/* ---------- Guess grid ---------- */

const guessBox = (row, col) => `
  <div class="col-5 guess-col">
    <div class="guess-box box-${col} ${row === 1 && col === 1 ? "current-box" : ""}"></div>
  </div>`;

const guessRow = (row) => `
  <div class="row g-1 guess-row row-${row} ${row === 1 ? "current-row" : ""}">
    ${repeat(COLS, (col) => guessBox(row, col))}
  </div>`;

/* ---------- Possible letters ---------- */

const possibleLetterBox = (col) => `
  <div class="col-5 possible-letter-box box-${col}">
    ${repeat(OPTIONS_PER_BOX, () => `<div class="possible-letter"></div>`)}
  </div>`;

/* ---------- Keyboard ---------- */

const letterKeys = (letters) =>
  letters
    .map((letter) => `<button type="button" class="keyboard-key letter-key">${letter}</button>`)
    .join("");

const enterKey = `<button type="button" class="keyboard-key enter-key">enter</button>`;
const backspaceKey = `<button type="button" class="keyboard-key backspace-key">&#x232B;</button>`;

const toggleKey = `
  <label class="keyboard-toggle">
    <input type="checkbox" class="keyboard-checkbox" />
    <span class="keyboard-slider"></span>
    <span class="keyboard-label">QWERTY</span>
    <span class="keyboard-label">ABCDE</span>
  </label>`;

const keyboardRows = [
  letterKeys(LAYOUTS.qwerty.slice(0, 10)),
  toggleKey + letterKeys(LAYOUTS.qwerty.slice(10, 19)),
  enterKey + letterKeys(LAYOUTS.qwerty.slice(19)) + backspaceKey,
];

/* ---------- Add everything to the page ---------- */

document.getElementById("guess-grid").innerHTML = repeat(ROWS, guessRow);
document.getElementById("letter-grid").innerHTML = repeat(COLS, possibleLetterBox);
document.getElementById("keyboard").innerHTML = keyboardRows
  .map((keys) => `<div class="keyboard-row">${keys}</div>`)
  .join("");
