import assert from 'node:assert/strict';
import test from 'node:test';

import { loadQuotes, parseQuotes } from '../src/quotes.js';

test('parseQuotes reads a well-formed collection', () => {
  const quotes = parseQuotes('[{"text":"a","author":"b"}]');
  assert.deepEqual(quotes, [{ text: 'a', author: 'b' }]);
});

test('parseQuotes accepts an empty collection', () => {
  assert.deepEqual(parseQuotes('[]'), []);
});

test('parseQuotes rejects malformed JSON', () => {
  assert.throws(() => parseQuotes('{', 'seed'), /seed: not valid JSON/);
});

test('parseQuotes rejects a non-array payload', () => {
  assert.throws(() => parseQuotes('{"text":"a"}', 'seed'), /seed: expected an array/);
});

test('parseQuotes rejects a quote missing its author', () => {
  assert.throws(() => parseQuotes('[{"text":"a"}]', 'seed'), /index 0 needs string "text" and "author"/);
});

test('loadQuotes returns the bundled collection', () => {
  const quotes = loadQuotes();
  assert.ok(quotes.length > 0, 'bundled collection should not be empty');
  for (const quote of quotes) {
    assert.equal(typeof quote.text, 'string');
    assert.equal(typeof quote.author, 'string');
  }
});
