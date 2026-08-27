# 1. Zero-dependency Node app with the built-in test runner

Date: 2026-08-27

## Status

Accepted

## Context

The app needed a stats section (quote count and average quote length) with a
unit test, under an explicit "keep it minimal and dependency-free" constraint.
The repository was empty apart from a README, so the stack, the test harness and
the shape of the app were all open questions rather than existing constraints.

The conventional choice for a JavaScript project is a test framework such as
Jest or Vitest. Both are ergonomic and familiar, but each pulls in a large
transitive dependency tree, a config file and a build/transform step — for a
project whose entire production surface is three small modules.

## Decision

Build the app as an ESM Node.js package with **no runtime and no dev
dependencies**, and run unit tests on the built-in `node:test` runner with
`node:assert/strict`, invoked via `npm test`.

Two supporting choices follow from the same minimalism:

- **Pure functions behind thin I/O.** `parseQuotes` (string in) is separated
  from `loadQuotes` (filesystem), and `render(argv, quotes)` returns a string
  rather than printing. Tests exercise behaviour directly, so no mocking
  library or subprocess harness is needed to cover the CLI.
- **Average length counts quote text only**, excluding the author, and an empty
  collection reports `0` rather than `NaN`. The alternative — letting
  `0 / 0` surface — would make the stats section render `NaN` in the one case a
  fresh install is most likely to hit.

## Consequences

- No `node_modules`, no lockfile, no transform step: `git clone && npm test`
  works offline on any Node 18+ install.
- We give up framework conveniences — snapshot testing, built-in mocking,
  parallel watch mode, rich diff output on failure. `node:test` covers
  assertions, subtests and filtering, which is sufficient at this size.
- `node:test` requires Node 18+, recorded in `engines`. This rules out older
  runtimes, which is an acceptable floor given 18 is long past release.
- If the app later grows features that genuinely need mocking or snapshots,
  adopting a framework is a contained change: the tests are plain functions
  asserting on return values, so they port with mechanical edits rather than a
  rewrite. This ADR should be revisited at that point, not treated as a
  permanent ban on dependencies.
