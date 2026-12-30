// Text helpers with no knowledge of companies: normalising, sound-alike folding, edit distance.

/** Lower-case words separated by single spaces. Accents and punctuation are removed. */
export function normalise(text) {
  return text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f'’]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Collapse spellings that sound the same when Indian names are written in English,
 * so "Zefirus" meets "Zephyrus" and "Chaandika" meets "Chandika".
 */
export function foldSound(word) {
  return word
    .replace(/ph/g, 'f')
    .replace(/([kgtdbs])h/g, '$1')
    .replace(/ck|q|c(?!h)/g, 'k')
    .replace(/w/g, 'v')
    .replace(/ee|y/g, 'i')
    .replace(/oo|ou/g, 'u')
    .replace(/(.)\1+/g, '$1');
}

/**
 * Edit distance where swapping two neighbouring letters counts as one mistake.
 * `full` compares whole words; `prefix` compares `a` with the closest beginning of `b`,
 * which lets a half-typed word contain a mistake.
 */
export function editDistance(a, b) {
  let beforeLast = [];
  let last = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1];
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (same ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        row[j] = Math.min(row[j], beforeLast[j - 2] + 1);
      }
    }
    beforeLast = last;
    last = row;
  }
  return { full: last[b.length], prefix: Math.min(...last) };
}
