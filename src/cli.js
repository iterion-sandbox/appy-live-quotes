#!/usr/bin/env node
import { pathToFileURL } from 'node:url';

import { loadQuotes } from './quotes.js';
import { computeStats, formatStats } from './stats.js';

const USAGE = `appy-live-quotes

Usage:
  appy-live-quotes            Print every quote, followed by the stats section
  appy-live-quotes stats      Print only the stats section
  appy-live-quotes --help     Show this message`;

function formatQuote(quote) {
  return `"${quote.text}"\n    — ${quote.author}`;
}

/**
 * Build the app's output for the given argv.
 *
 * Returned as a string rather than printed so tests can assert on it.
 *
 * @param {string[]} argv
 * @param {{ text: string, author: string }[]} quotes
 * @returns {string}
 */
export function render(argv, quotes) {
  const [command] = argv;

  if (command === '--help' || command === '-h' || command === 'help') {
    return USAGE;
  }

  const statsSection = formatStats(computeStats(quotes));

  if (command === 'stats') {
    return statsSection;
  }

  if (command !== undefined) {
    throw new Error(`unknown command "${command}"\n\n${USAGE}`);
  }

  return [...quotes.map(formatQuote), '', statsSection].join('\n');
}

// pathToFileURL rather than `file://${argv[1]}`: the naive form fails to match
// whenever the path needs escaping (spaces, non-ASCII), silently printing
// nothing instead of running.
const invokedDirectly =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  try {
    console.log(render(process.argv.slice(2), loadQuotes()));
  } catch (error) {
    console.error(`appy-live-quotes: ${error.message}`);
    process.exitCode = 1;
  }
}
