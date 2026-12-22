# rowtally

rowtally is a small CSV row checker CLI: it reports every row whose field count differs from the header, so ragged CSV files fail fast in CI instead of breaking an import later.

It is a single dependency-free Node.js file. It understands quoted fields (including commas and doubled quotes inside quotes), works on comma or tab separated input, and exits non-zero when it finds a ragged row.

This is an experimental test project kept small on purpose.

## Install

Copy `index.js` into your project, or run it straight from a clone:

```sh
git clone https://github.com/gomyx/rowtally
node rowtally/index.js data.csv
```

Node 16 or newer is enough. There is nothing to `npm install`.

## Usage

```sh
node index.js orders.csv           # comma separated
node index.js export.tsv --tsv     # tab separated
node index.js orders.csv --json    # machine-readable report
```

Example input:

```csv
id,name,qty
1,"bolt, hex",4
2,washer
3,nut,10,extra
```

Output:

```
header fields: 3, data rows: 3, ragged rows: 2
  line 3: 2 fields
  line 4: 4 fields
```

Exit status is `0` when every row matches the header, `1` when at least one row is ragged, and `2` on a usage error. The text report lists at most 50 ragged lines; the `--json` report lists all of them.

## JSON report

```json
{"header":3,"rows":3,"bad":[{"line":3,"fields":2},{"line":4,"fields":4}]}
```

`header` is the number of fields in the first line, `rows` is the number of data rows, and `bad` holds one entry per ragged row with its 1-based line number and its field count.

## Using it as a library

```js
const { tally } = require('./index.js');
const report = tally(fs.readFileSync('orders.csv', 'utf8'), ',');
if (report.bad.length) throw new Error(`${report.bad.length} ragged rows`);
```

## How quoting is handled

A field that starts with a double quote runs until the next unpaired double quote, so `"bolt, hex"` is one field and `"say ""hi"""` reads as `say "hi"`. rowtally does not support line breaks inside quoted fields: such a record is counted as two short rows, which is usually what you want to know about anyway.

## Why

Most CSV parsers either throw on the first bad row or silently pad and truncate. When a nightly export starts producing ragged rows you want the line numbers of all of them, before the data reaches a database. rowtally does only that, in about fifty lines you can read in a minute.

## Limitations

- No multi-line quoted fields.
- The separator is a single character (comma by default, tab with `--tsv`).
- The whole file is read into memory; very large files should be split first.

## License

MIT
