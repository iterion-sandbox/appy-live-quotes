import assert from 'node:assert/strict';
import test from 'node:test';

import { render } from '../src/cli.js';

const QUOTES = [
  { text: 'abcd', author: 'Ada' },
  { text: 'ab', author: 'Grace' },
];

test('default output lists quotes and ends with the stats section', () => {
  const output = render([], QUOTES);
  assert.match(output, /"abcd"\n {4}— Ada/);
  assert.match(output, /"ab"\n {4}— Grace/);
  assert.match(output, /Stats\n-----\nQuotes loaded: {2}2\nAverage length: 3\.0 characters$/);
});

test('stats command prints only the stats section', () => {
  const output = render(['stats'], QUOTES);
  assert.equal(output, 'Stats\n-----\nQuotes loaded:  2\nAverage length: 3.0 characters');
  assert.doesNotMatch(output, /Ada/);
});

test('stats command works on an empty collection', () => {
  assert.match(render(['stats'], []), /Quotes loaded: {2}0\nAverage length: 0\.0 characters/);
});

test('--help prints usage without stats', () => {
  const output = render(['--help'], QUOTES);
  assert.match(output, /Usage:/);
  assert.doesNotMatch(output, /Quotes loaded/);
});

test('an unknown command is an error', () => {
  assert.throws(() => render(['bogus'], QUOTES), /unknown command "bogus"/);
});
