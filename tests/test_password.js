// Tests the REAL generate logic exported from ../app.js.
// Run: node tests/test_password.js
const assert = require('assert');
const { CATEGORIES, randomIndex, generatePassword } = require('../app.js');

const ALL = { upper: true, lower: true, digits: true, symbols: true, ambiguous: false };

// No category selected -> empty (UI shows the warning and resets the bar).
assert.strictEqual(generatePassword({ upper: false, lower: false, digits: false, symbols: false }, 16), '');

// Requested length honoured, and never below the number of selected categories.
assert.strictEqual(generatePassword(ALL, 16).length, 16);
assert.strictEqual(generatePassword(ALL, 64).length, 64);
assert.strictEqual(generatePassword(ALL, 2).length, 4, 'min length = selected categories');
assert.strictEqual(generatePassword({ digits: true }, 6).length, 6);

// Every selected category is present in every password.
for (let run = 0; run < 200; run++) {
  const pw = generatePassword(ALL, 8);
  for (const [key, set] of Object.entries(CATEGORIES)) {
    assert([...pw].some((ch) => set.includes(ch)), `run ${run}: no ${key} in ${pw}`);
  }
}
// Unselected categories never appear.
for (let run = 0; run < 50; run++) {
  assert(/^[0-9]+$/.test(generatePassword({ digits: true }, 12)));
}

// Similar-character filter removes l, 1, I, O, 0 and keeps the length.
for (let run = 0; run < 200; run++) {
  const pw = generatePassword({ ...ALL, ambiguous: true }, 32);
  assert.strictEqual(pw.length, 32);
  assert(!/[l1IO0]/.test(pw), 'ambiguous char leaked: ' + pw);
}

// randomIndex (the real rejection sampler) is uniform, no modulo bias.
const counts = [0, 0, 0];
for (let i = 0; i < 30000; i++) counts[randomIndex(3)]++;
for (const c of counts) assert(Math.abs(c - 10000) < 600, 'biased counts: ' + counts);

console.log('password-generator: all tests passed, uniform counts', counts);
