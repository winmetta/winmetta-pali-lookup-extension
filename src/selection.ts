/** The longest selection worth looking up, in code points. */
export const MAX_SELECTION = 256;

// Spaces and punctuation around or between words, including the Burmese ၊ and ။.
const SEPARATORS = /[\s၊။.,;:!?()[\]{}"'“”‘’/\\|*·•…–—-]+/u;
// A word needs at least one letter of the script: digits alone are not a word.
const MYANMAR = /(?=\p{L})\p{Script=Myanmar}/u;
const LATIN = /(?=\p{L})\p{Script=Latin}/u;

export interface SelectedWord {
  word: string;
  script: "iast" | "mymr";
}

/** The Pāḷi words worth looking up in a selection; empty when there are none or it is too long. */
export function selectedWords(text: string): SelectedWord[] {
  const normalized = text.normalize("NFC");
  if ([...normalized].length > MAX_SELECTION) return [];
  const words: SelectedWord[] = [];
  for (const word of normalized.split(SEPARATORS)) {
    if (MYANMAR.test(word)) words.push({ word, script: "mymr" });
    else if (LATIN.test(word)) words.push({ word, script: "iast" });
  }
  return words;
}
