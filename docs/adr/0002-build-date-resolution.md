# 0002 — Resolve the build date from a layered chain, and never commit the stamp

- Status: Accepted
- Date: 2026-08-26

## Context

The about page must report the **build date** — when the running artifact was
produced. That value does not exist in the source tree, so it has to come from
somewhere at build or run time. Three options were on the table:

1. **Render the current time.** Trivial, and wrong: it reports when the page was
   requested, which for a long-running process drifts arbitrarily far from the
   build and tells the reader nothing useful.
2. **Commit a generated `build-info.json`.** Simple to read at runtime, but the
   file is derived, so regenerating it changes the tree on every build. Repos
   that gate CI on `regenerate && git diff --exit-code` would then be red on
   every single build, and reviewers would see a churning diff hunk in every PR.
3. **Read the git commit date at runtime.** Accurate in a checkout, but a
   deployed container has neither `.git` nor a `git` binary, and spawning a
   subprocess per request is wasteful.

## Decision

Resolve the date from the first source that yields a parseable value:

1. `BUILD_DATE` from the environment — what CI or a Docker build arg sets;
2. `build-info.json`, written by `npm run build` and **gitignored**;
3. the `HEAD` committer date, via `git log -1 --format=%cI`.

Sources are evaluated lazily, so the git subprocess only runs when the two
cheap sources are empty, and the whole chain runs **once at process start**,
not per request. Unparseable values are skipped rather than adopted. When every
source comes up empty the resolver returns `null` and the page renders
`unknown`.

`scripts/build.mjs` deliberately does not read an existing `build-info.json`:
re-reading the previous stamp would make every rebuild report the first build's
date.

## Consequences

- Each deployment target gets an accurate date by the mechanism it actually
  has: env var in CI/containers, stamp file in a built artifact, git in a dev
  checkout.
- Because the stamp is gitignored, there is no generated artifact in version
  control and therefore no codegen-drift gate to satisfy — building never dirties
  the tree.
- The cost is three code paths instead of one, and the runtime can no longer
  assume a date exists. That is why `null` is a first-class outcome, present in
  the JSON payload and rendered honestly in the HTML, rather than being papered
  over with `Date.now()`.
- A container built without `BUILD_DATE` and without running `npm run build`
  will report `unknown`. That is the intended failure mode — a visibly missing
  date is better than a confidently wrong one — but image builds should set one
  of the two.
