# rowtally usage notes

These notes cover running rowtally in CI and reading its reports.

## In a CI job

```yaml
- name: Check CSV exports for ragged rows
  run: node tools/rowtally/index.js exports/orders.csv
```

The step fails when any row has a different number of fields from the header, and the log lists the line numbers.

## Checking many files

```sh
for f in exports/*.csv; do node index.js "$f" || echo "ragged: $f"; done
```

## Reading the JSON report in a script

```sh
node index.js orders.csv --json | jq '.bad | length'
```

## Tab separated files

Pass `--tsv`. Quoting rules are the same as for commas.

## Exit codes

| code | meaning |
|---|---|
| 0 | every data row has the header's field count |
| 1 | at least one ragged row |
| 2 | usage error (no file given) |
