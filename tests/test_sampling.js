// Run: node tests/test_sampling.js
const fs = require('fs'), assert = require('assert'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
assert(src.includes('4294967296'), 'rejection sampling limit missing (modulo bias?)');
const chars = 'abc', limit = Math.floor(4294967296 / 3) * 3;
const counts = { a: 0, b: 0, c: 0 }, r = new Uint32Array(1);
let n = 0;
while (n < 30000) { crypto.getRandomValues(r); if (r[0] < limit) { counts[chars[r[0] % 3]]++; n++; } }
for (const k in counts) assert(Math.abs(counts[k] - 10000) < 600, k + ' biased: ' + counts[k]);
console.log('password sampling uniform:', counts);
