# appy-live-quotes

A tiny quotes app with no dependencies — runtime or dev. Requires Node.js 18+.

```sh
node src/cli.js          # print every quote, then the stats section
node src/cli.js stats    # print only the stats section
npm test                 # run the unit tests (built-in node:test runner)
```

## Stats

The app reports two numbers about the loaded collection:

- **Quotes loaded** — how many quotes were read from `data/quotes.json`.
- **Average length** — the mean character count of the quote *text*, rounded to
  one decimal place. Authors are metadata and are not counted.

It appears at the end of the default output, or on its own via the `stats`
subcommand:

```
$ node src/cli.js stats
Stats
-----
Quotes loaded:  7
Average length: 50.7 characters
```

An empty collection reports `0` and `0.0` rather than failing, so the section
always renders.

## Layout

| Path                 | Purpose                                          |
| -------------------- | ------------------------------------------------ |
| `data/quotes.json`   | The seed quote collection.                       |
| `src/quotes.js`      | Loads and validates a collection.                |
| `src/stats.js`       | Computes and formats the stats section.          |
| `src/cli.js`         | Entrypoint and output rendering.                 |
| `test/`              | Unit tests, one file per module.                 |
