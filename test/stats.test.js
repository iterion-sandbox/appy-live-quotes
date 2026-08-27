import assert from 'node:assert/strict';
import test from 'node:test';

import { loadQuotes } from '../src/quotes.js';
import { computeStats, formatStats } from '../src/stats.js';

test('computeStats counts quotes and averages their length', () => {
  const quotes = [{ text: 'abcd' }, { text: 'ab' }];
  assert.deepEqual(computeStats(quotes), { count: 2, averageLength: 3 });
});

test('computeStats rounds the average to one decimal place', () => {
  // Lengths 1, 2 and 2 average to 1.666... -> 1.7
  const quotes = [{ text: 'a' }, { text: 'ab' }, { text: 'cd' }];
  assert.deepEqual(computeStats(quotes), { count: 3, averageLength: 1.7 });
});

test('computeStats returns zeroes for an empty collection', () => {
  assert.deepEqual(computeStats([]), { count: 0, averageLength: 0 });
});

test('computeStats ignores the author when measuring length', () => {
  const withAuthor = computeStats([{ text: 'abcd', author: 'a very long author name' }]);
  assert.equal(withAuthor.averageLength, 4);
});

test('computeStats rejects a non-array input', () => {
  assert.throws(() => computeStats(null), TypeError);
});

test('computeStats rejects a quote without string text', () => {
  assert.throws(() => computeStats([{ author: 'nobody' }]), TypeError);
});

test('formatStats renders a labelled section', () => {
  const output = formatStats({ count: 2, averageLength: 3 });
  assert.equal(output, ['Stats', '-----', 'Quotes loaded:  2', 'Average length: 3.0 characters'].join('\n'));
});

test('formatStats always shows one decimal place', () => {
  assert.match(formatStats({ count: 0, averageLength: 0 }), /Average length: 0\.0 characters/);
});

test('stats of the bundled collection are self-consistent', () => {
  const quotes = loadQuotes();
  const stats = computeStats(quotes);
  assert.equal(stats.count, quotes.length);

  const expected = quotes.reduce((sum, q) => sum + q.text.length, 0) / quotes.length;
  assert.ok(Math.abs(stats.averageLength - expected) <= 0.05, 'average should track the raw mean');
});
