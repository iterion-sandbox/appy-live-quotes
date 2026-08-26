# 0001 — Serve the app from the Node.js standard library, with no dependencies

- Status: Accepted
- Date: 2026-08-26

## Context

The repository was empty apart from a README naming the app, so the first
feature (an about page) had to bring up the HTTP substrate it attaches to. The
brief asked for something minimal and dependency-free.

The obvious alternative is a small framework — Express or Fastify — which would
give routing, content negotiation and a test client for a handful of lines of
config, at the cost of a dependency tree (Express pulls ~60 transitive packages)
that has to be installed, audited and upgraded for the lifetime of the app.

## Decision

Use `node:http` directly and take no runtime dependencies. Tests run on the
built-in `node:test` runner and `node:assert`, so there is no dev-dependency
tree either, and `npm install` has nothing to fetch.

Routing is a plain object mapping path to handler, and the request/response
translation lives in a pure `handleRequest({ method, url })` function that
returns `{ status, headers, body }`. `createServer()` is a thin adapter from
that function to a real socket.

## Consequences

- No lockfile churn, no supply-chain surface, no install step in the container
  image; `npm ci` on an empty dependency set is instant.
- Route tests call `handleRequest()` directly and never bind a port, so the
  suite is fast and free of port collisions. One test per surface still goes
  over a real socket (on port 0) to prove the adapter is wired up.
- We give up what a framework provides: middleware, body parsing, streaming
  helpers, path parameters. Today the app has three static routes and needs
  none of it. If the live-quotes feature later needs path params, query
  validation or SSE, revisit this — the `routes` object is the seam where a
  framework would slot in, and the pure handler layer is what would need
  rewriting.
- `escapeHtml()` is hand-rolled rather than inherited from a template engine.
  It is small and covered by tests, but it is ours to get right; anything
  richer than string interpolation should reopen this decision.
