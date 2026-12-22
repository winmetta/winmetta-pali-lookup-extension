/**
 * Lookup in the dataset's static shard files (winmetta/pali-myanmar-dictionaries docs/shards.md).
 * A request carries only the first letters of the key, never the word.
 */
import { transliterate } from "@winmetta/pali-script";
import {
  canonicalizeMyanmarSyllables,
  HEADWORD_KEY_VERSION,
  toHeadwordNorm,
} from "@winmetta/pali-text";
import type { SelectedWord } from "./selection.js";

export const DATA_URL = "https://app.winmetta.org/dict-data/v0.2.1";
const MAX_HEADWORDS = 20;
const CONSONANT = /[\u1000-\u1021]/g;

interface Index {
  keyVersion: number;
  startPrefix: number;
  split: string[];
}

interface Sources {
  sources: {
    id: string;
    title: string;
    license: string;
    rank: number;
  }[];
  licenses: Record<string, { name: string; attribution?: string }>;
}

/** s: source id, d: definition (plain text), l: licence when it differs from the source's. */
interface Entry {
  s: string;
  d: string;
  l?: string;
}

/** [loose key, headword, IAST, entries] */
type Word = [string, string, string | null, Entry[]];

export interface Answer {
  /** The word in Myanmar script, as looked up. */
  query: string;
  match: "exact" | "loose" | "prefix" | "none";
  headwords: {
    headword: string;
    iast: string | null;
    entries: { source: string; definition: string }[];
  }[];
  /** Licence credits for what is shown. */
  credits: string[];
}

export function toMyanmar({ word, script }: SelectedWord): string {
  return script === "iast"
    ? transliterate(word, "iast", "mymr", { strict: false })
    : canonicalizeMyanmarSyllables(word);
}

/** The file stem that can hold `key`. */
export function shardStem(
  key: string,
  { startPrefix, split }: Pick<Index, "startPrefix" | "split">,
): string {
  let prefix = key.slice(0, startPrefix);
  let exact = "";
  while (split.includes(prefix)) {
    if (key.length === prefix.length) {
      exact = "_";
      break;
    }
    prefix = key.slice(0, prefix.length + 1);
  }
  const hex = Array.from(prefix, (c) => c.codePointAt(0)!.toString(16));
  return hex.join("-") + exact;
}

function match(words: Word[], query: string, key: string, prefix: string) {
  const exact = words.filter(([, headword]) => headword === query);
  if (exact.length) return { match: "exact" as const, hits: exact };
  const loose = words.filter(([wordKey]) => wordKey === key);
  if (loose.length) return { match: "loose" as const, hits: loose };
  // The file holds only keys that start with its prefix, so a shorter key sees too little.
  const consonants = key.match(CONSONANT)?.length ?? 0;
  if (key.length >= prefix.length && consonants >= 2) {
    const hits = words.filter(([wordKey]) => wordKey.startsWith(key));
    if (hits.length) return { match: "prefix" as const, hits };
  }
  return { match: "none" as const, hits: [] };
}

export function createDictionary(
  base = DATA_URL,
  fetcher: (url: string) => Promise<Response> = (url) => fetch(url),
) {
  const cache = new Map<string, Promise<unknown>>();

  /** null when the file does not exist: no entry has that key. A failure is retried next time. */
  function load<T>(path: string): Promise<T | null> {
    let pending = cache.get(path) as Promise<T | null> | undefined;
    if (!pending) {
      pending = fetcher(`${base}/${path}`).then((response) => {
        if (response.status === 404) return null;
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<T>;
      });
      cache.set(path, pending);
      pending.catch(() => cache.delete(path));
    }
    return pending;
  }

  return async function lookup(query: string): Promise<Answer> {
    const [index, sources] = await Promise.all([
      load<Index>("index.json"),
      load<Sources>("sources.json"),
    ]);
    if (!index || !sources) {
      cache.clear(); // so that "Try again" asks again
      throw new Error("dictionary data is missing");
    }
    if (index.keyVersion !== HEADWORD_KEY_VERSION)
      throw new Error("dictionary data uses another headword key version");

    const key = toHeadwordNorm(query);
    const none: Answer = { query, match: "none", headwords: [], credits: [] };
    if (!key) return none;
    const shard = await load<{ p: string; w: Word[] }>(
      `s/${shardStem(key, index)}.json`,
    );
    if (!shard) return none;

    const found = match(shard.w, query, key, shard.p);
    const byId = new Map(sources.sources.map((s) => [s.id, s]));
    const rank = (id: string) => byId.get(id)?.rank ?? Number.MAX_SAFE_INTEGER;
    const credits = new Set<string>();
    const headwords = found.hits
      .slice(0, MAX_HEADWORDS)
      .map(([, headword, iast, entries]) => ({
        headword,
        iast,
        entries: [...entries]
          .sort((a, b) => rank(a.s) - rank(b.s))
          .map((entry) => {
            const source = byId.get(entry.s);
            const licence =
              sources.licenses[entry.l ?? source?.license ?? ""];
            const title = source?.title ?? entry.s;
            credits.add(
              [title, licence?.name, licence?.attribution]
                .filter(Boolean)
                .join(" · "),
            );
            return { source: title, definition: entry.d };
          }),
      }));
    return { query, match: found.match, headwords, credits: [...credits] };
  };
}
