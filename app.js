"use strict";
// Password generator — pure logic exported for Node tests, UI wired in browser.
const CATEGORIES = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.<>?',
};
const AMBIGUOUS = /[l1IO0]/g;

// Unbiased index in [0, n): rejection sampling, plain % would favour low values.
function randomIndex(n) {
  const limit = Math.floor(4294967296 / n) * n;
  const rand = new Uint32Array(1);
  do { crypto.getRandomValues(rand); } while (rand[0] >= limit);
  return rand[0] % n;
}

// Character sets for the selected categories, ambiguous chars removed if asked.
function selectedSets(opts) {
  return Object.keys(CATEGORIES)
    .filter((key) => opts[key])
    .map((key) => (opts.ambiguous ? CATEGORIES[key].replace(AMBIGUOUS, '') : CATEGORIES[key]))
    .filter((set) => set.length > 0);
}

// Returns '' when no category is selected. Otherwise the password has the
// requested length (at least one char per selected category) and is
// guaranteed to contain a character from every selected category.
function generatePassword(opts, length) {
  const sets = selectedSets(opts);
  if (!sets.length) return '';
  const pool = sets.join('');
  const len = Math.max(Math.floor(length) || 0, sets.length);
  const chars = sets.map((set) => set[randomIndex(set.length)]);
  while (chars.length < len) chars.push(pool[randomIndex(pool.length)]);
  for (let i = chars.length - 1; i > 0; i--) { // Fisher-Yates, unbiased
    const j = randomIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CATEGORIES, randomIndex, selectedSets, generatePassword };
}

if (typeof document !== 'undefined') {
  const $ = (id) => document.getElementById(id);
  const readOptions = () => ({
    upper: $('upper').checked, lower: $('lower').checked,
    digits: $('digits').checked, symbols: $('symbols').checked,
    ambiguous: $('ambiguous').checked,
  });

  function generate() {
    const opts = readOptions(), len = +$('length').value;
    const pw = generatePassword(opts, len);
    if (!pw) { // reset everything, no stale password strength left behind
      $('password').textContent = 'اختار نوع حروف واحد على الأقل';
      $('fill').style.width = '0%';
      $('strength').textContent = '';
      return;
    }
    $('password').textContent = pw;
    const poolSize = selectedSets(opts).join('').length;
    const bits = len * Math.log2(poolSize);
    $('fill').style.width = Math.min(100, bits / 128 * 100) + '%';
    $('fill').style.background = bits < 50 ? '#c0392b' : bits < 80 ? '#e67e22' : 'var(--ok)';
    $('strength').textContent = `القوة: ${bits < 50 ? 'ضعيفة' : bits < 80 ? 'متوسطة' : bits < 110 ? 'قوية' : 'قوية جدًا'} (${Math.round(bits)} بت)`;
  }

  $('length').oninput = () => { $('len-val').textContent = $('length').value; generate(); };
  document.querySelectorAll('.opts input').forEach((i) => { i.onchange = generate; });
  $('generate').onclick = generate;
  $('copy').onclick = async () => {
    if (!selectedSets(readOptions()).length) return;
    let ok = false;
    try { await navigator.clipboard.writeText($('password').textContent); ok = true; }
    catch (e) {
      const ta = document.createElement('textarea');
      ta.value = $('password').textContent;
      document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
      ta.remove();
    }
    $('copy').textContent = ok ? 'اتنسخت' : 'فشل النسخ، انسخها يدويًا';
    setTimeout(() => { $('copy').textContent = 'نسخ'; }, 2000);
  };
  generate();
}
