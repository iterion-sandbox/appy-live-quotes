# appy-live-quotes

A deliberately small web app that serves live quotes over plain HTTP, built on
the Node.js standard library with **no runtime dependencies**.

```sh
npm start            # http://localhost:8080 (override with PORT / HOST)
npm test             # node:test, no test framework to install
npm run build        # stamps the build date into build-info.json
```

## About page

`GET /about` renders a small page with the app name, a one-paragraph
description of what the app is, and the date the running build was produced.
`GET /about.json` returns the same facts as JSON:

```json
{
  "name": "appy-live-quotes",
  "version": "0.1.0",
  "description": "appy-live-quotes is a deliberately small web app …",
  "buildDate": "2026-08-26T10:04:15.000Z"
}
```

The build date is resolved once at startup from the first source that yields a
usable value:

1. the `BUILD_DATE` environment variable — set this in CI or via a Docker build
   arg to record the real build time;
2. `build-info.json`, written by `npm run build` (gitignored — it is a build
   output, not source);
3. the `HEAD` commit date, so a dev checkout shows something sensible.

If none of them produce a date, the page says `unknown` rather than reporting a
misleading one. See [ADR 0002](docs/adr/0002-build-date-resolution.md).
