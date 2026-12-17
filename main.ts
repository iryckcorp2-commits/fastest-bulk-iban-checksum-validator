// Fastest Bulk IBAN Checksum Validator in Node.
//
// One pass over the input bytes. Spaces are skipped and a-z is upper-cased
// as bytes arrive, so no line is ever materialised as a string. The mod-97
// remainder is carried over the tail of the IBAN (everything after the
// first four characters); the first four characters, which ISO 13616
// moves to the end, are folded in at the end of the line: their expanded
// form is always six digits (two letters worth two digits each, then the
// two check digits), and 10^6 mod 97 = 27, so the full remainder is
// (tail * 27 + head) mod 97. The running tail is reduced mod 97 only
// when it grows past 9*10^13: one more step multiplies by at most 100
// and adds at most 35, staying under 2^53, so every step stays exact
// in a plain JavaScript number and no BigInt is ever allocated. That
// keeps the modulo division down to roughly once per dozen characters
// instead of once per character, which is where a byte loop that
// reduces at every step spends its time.
//
// A line is valid iff, after stripping spaces and upper-casing, it is
// 15..34 characters, matches /^[A-Z]{2}\d{2}[A-Z0-9]+$/, and the
// rearranged number is 1 mod 97. The answer is "<CC> VALID" or
// "<CC> INVALID", with CC = XX when the first two characters are not
// both ASCII letters. Every input line, empty ones included, gets
// exactly one answer line.

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

let input: Buffer;
let outPath = '';
try {
  const name = readdirSync(inDir).find((f) => f.endsWith('.in')) || '';
  input = readFileSync(inDir + '/' + name);
  outPath = outDir + '/' + name.slice(0, -3) + '.out';
} catch {
  // No mounted input directory (local sample run): read stdin instead.
  input = readFileSync(0);
}

const n = input.length;
let out = Buffer.allocUnsafe(n > 1048576 ? n : 1048576);
let o = 0;

let pos = 0; // stripped characters seen on this line
let cc0 = 0;
let cc1 = 0;
let head = 0; // expanded value of the first four characters
let tail = 0; // running mod-97 remainder of the rest
let bad = 0;
let dirty = 0; // any byte at all since the last LF

for (let i = 0; i < n; i++) {
  const b0 = input[i];
  if (b0 === 10) {
    // End of line: emit the answer.
    if (o + 11 > out.length) {
      const bigger = Buffer.allocUnsafe(out.length * 2);
      out.copy(bigger);
      out = bigger;
    }
    if (cc0 >= 65 && cc0 <= 90 && cc1 >= 65 && cc1 <= 90) {
      out[o++] = cc0;
      out[o++] = cc1;
    } else {
      out[o++] = 88; // X
      out[o++] = 88; // X
    }
    if (!bad && pos >= 15 && pos <= 34 && ((tail % 97) * 27 + head) % 97 === 1) {
      out[o++] = 32;
      out[o++] = 86; // V
      out[o++] = 65; // A
      out[o++] = 76; // L
      out[o++] = 73; // I
      out[o++] = 68; // D
      out[o++] = 10;
    } else {
      out[o++] = 32;
      out[o++] = 73; // I
      out[o++] = 78; // N
      out[o++] = 86; // V
      out[o++] = 65; // A
      out[o++] = 76; // L
      out[o++] = 73; // I
      out[o++] = 68; // D
      out[o++] = 10;
    }
    pos = 0;
    cc0 = 0;
    cc1 = 0;
    head = 0;
    tail = 0;
    bad = 0;
    dirty = 0;
    continue;
  }
  dirty = 1;
  if (b0 === 32) continue; // strip spaces
  const b = b0 >= 97 && b0 <= 122 ? b0 - 32 : b0; // upper-case a-z
  pos++;
  if (pos <= 4) {
    if (pos === 1) {
      cc0 = b;
      if (b >= 65 && b <= 90) head = b - 55;
      else bad = 1;
    } else if (pos === 2) {
      cc1 = b;
      if (b >= 65 && b <= 90) head = head * 100 + (b - 55);
      else bad = 1;
    } else if (b >= 48 && b <= 57) {
      head = head * 10 + (b - 48);
    } else {
      bad = 1;
    }
  } else if (b >= 48 && b <= 57) {
    tail = tail * 10 + (b - 48);
    if (tail > 90000000000000) tail %= 97;
  } else if (b >= 65 && b <= 90) {
    tail = tail * 100 + (b - 55);
    if (tail > 90000000000000) tail %= 97;
  } else {
    bad = 1;
  }
}

// A final line with no trailing LF still gets its answer.
if (dirty) {
  if (o + 11 > out.length) {
    const bigger = Buffer.allocUnsafe(out.length * 2);
    out.copy(bigger);
    out = bigger;
  }
  if (cc0 >= 65 && cc0 <= 90 && cc1 >= 65 && cc1 <= 90) {
    out[o++] = cc0;
    out[o++] = cc1;
  } else {
    out[o++] = 88;
    out[o++] = 88;
  }
  if (!bad && pos >= 15 && pos <= 34 && ((tail % 97) * 27 + head) % 97 === 1) {
    out[o++] = 32;
    out[o++] = 86;
    out[o++] = 65;
    out[o++] = 76;
    out[o++] = 73;
    out[o++] = 68;
    out[o++] = 10;
  } else {
    out[o++] = 32;
    out[o++] = 73;
    out[o++] = 78;
    out[o++] = 86;
    out[o++] = 65;
    out[o++] = 76;
    out[o++] = 73;
    out[o++] = 68;
    out[o++] = 10;
  }
}

if (outPath) writeFileSync(outPath, out.subarray(0, o));
else process.stdout.write(out.subarray(0, o));
