/**
 * Summary statistics for a quote collection.
 *
 * @typedef {object} QuoteStats
 * @property {number} count Number of quotes loaded.
 * @property {number} averageLength Mean character count of quote text,
 *   rounded to one decimal place. `0` for an empty collection.
 */

/**
 * Compute stats for a quote collection.
 *
 * Length is measured over the quote text only — the author is metadata, not
 * part of the quote. An empty collection yields zeroes rather than NaN so the
 * stats section always renders.
 *
 * @param {{ text: string }[]} quotes
 * @returns {QuoteStats}
 */
export function computeStats(quotes) {
  if (!Array.isArray(quotes)) {
    throw new TypeError('computeStats expects an array of quotes');
  }

  if (quotes.length === 0) {
    return { count: 0, averageLength: 0 };
  }

  const totalLength = quotes.reduce((sum, quote) => {
    if (typeof quote?.text !== 'string') {
      throw new TypeError('computeStats expects every quote to have string "text"');
    }
    return sum + quote.text.length;
  }, 0);

  return {
    count: quotes.length,
    averageLength: Math.round((totalLength / quotes.length) * 10) / 10,
  };
}

/**
 * Render stats as a plain-text section for CLI output.
 *
 * @param {QuoteStats} stats
 * @returns {string}
 */
export function formatStats(stats) {
  return [
    'Stats',
    '-----',
    `Quotes loaded:  ${stats.count}`,
    `Average length: ${stats.averageLength.toFixed(1)} characters`,
  ].join('\n');
}
