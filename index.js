#!/usr/bin/env node
// rowtally: report CSV rows whose field count differs from the header. No dependencies.
'use strict';
const fs = require('fs');
function splitCsvLine(line, sep) {
  const out = []; let cur = ''; let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') q = false;
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === sep) { out.push(cur); cur = ''; }
    else cur += c;
  }
  out.push(cur);
  return out;
}
function tally(text, sep) {
  const lines = text.split(/\r?\n/).filter((l, i, a) => !(i === a.length - 1 && l === ''));
  if (!lines.length) return { header: 0, rows: 0, bad: [] };
  const want = splitCsvLine(lines[0], sep).length; const bad = [];
  for (let i = 1; i < lines.length; i++) {
    const n = splitCsvLine(lines[i], sep).length;
    if (n !== want) bad.push({ line: i + 1, fields: n });
  }
  return { header: want, rows: lines.length - 1, bad };
}
if (require.main === module) {
  const args = process.argv.slice(2);
  const sep = args.includes('--tsv') ? '\t' : ',';
  const json = args.includes('--json');
  const file = args.find(a => !a.startsWith('--'));
  if (!file) { console.error('usage: rowtally <file.csv> [--tsv] [--json]'); process.exit(2); }
  const r = tally(fs.readFileSync(file, 'utf8'), sep);
  if (json) console.log(JSON.stringify(r));
  else {
    console.log(`header fields: ${r.header}, data rows: ${r.rows}, ragged rows: ${r.bad.length}`);
    for (const b of r.bad.slice(0, 50)) console.log(`  line ${b.line}: ${b.fields} fields`);
  }
  process.exit(r.bad.length ? 1 : 0);
}
module.exports = { tally, splitCsvLine };
