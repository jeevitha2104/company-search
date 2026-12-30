import { normalise } from './text.js';

/** Split a name into {text, hit} pieces, marking the words that matched the search. */
export function markWords(name, terms) {
  return name.split(/(\s+)/).map((text) => ({ text, hit: terms.has(normalise(text)) }));
}

/** Split a company number around the typed fragment. */
export function markFragment(number, fragment) {
  const at = fragment ? number.indexOf(fragment) : -1;
  if (at < 0) return [{ text: number, hit: false }];
  return [
    { text: number.slice(0, at), hit: false },
    { text: fragment, hit: true },
    { text: number.slice(at + fragment.length), hit: false },
  ].filter((piece) => piece.text);
}
