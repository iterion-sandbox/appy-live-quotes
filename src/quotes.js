import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const DEFAULT_SOURCE = new URL('../data/quotes.json', import.meta.url);

/**
 * Parse a quote collection from raw JSON text.
 *
 * Kept separate from file access so callers (and tests) can exercise the
 * validation rules without touching the filesystem.
 *
 * @param {string} raw JSON text holding an array of `{ text, author }`.
 * @param {string} [label] Name used in error messages.
 * @returns {{ text: string, author: string }[]}
 */
export function parseQuotes(raw, label = '<input>') {
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (cause) {
    throw new Error(`${label}: not valid JSON`, { cause });
  }

  if (!Array.isArray(parsed)) {
    throw new Error(`${label}: expected an array of quotes`);
  }

  return parsed.map((quote, index) => {
    if (typeof quote?.text !== 'string' || typeof quote?.author !== 'string') {
      throw new Error(`${label}: quote at index ${index} needs string "text" and "author"`);
    }
    return { text: quote.text, author: quote.author };
  });
}

/**
 * Load the bundled quote collection (or an explicit override).
 *
 * @param {string | URL} [source] Path or URL of a JSON quote file.
 * @returns {{ text: string, author: string }[]}
 */
export function loadQuotes(source = DEFAULT_SOURCE) {
  const label = source instanceof URL ? fileURLToPath(source) : String(source);
  return parseQuotes(readFileSync(source, 'utf8'), label);
}
