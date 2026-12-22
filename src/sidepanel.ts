import { createDictionary, toMyanmar, type Answer } from "./lookup.js";
import { selectedWords, type SelectedWord } from "./selection.js";
import { STRINGS, type Language } from "./strings.js";

const lookup = createDictionary();
const $ = (id: string) => document.getElementById(id)!;

let language: Language = "my";
let words: SelectedWord[] = [];
let current = 0;
/** Only the latest lookup may write to the page. */
let request = 0;

function element(tag: string, text = "", lang?: string): HTMLElement {
  const node = document.createElement(tag);
  node.textContent = text;
  if (lang) node.lang = lang;
  return node;
}

function renderAnswer(answer: Answer): Node[] {
  const t = STRINGS[language];
  if (answer.match === "none")
    return [element("h2", answer.query, "my"), element("p", t.none)];
  const nodes: Node[] = [];
  if (answer.match === "prefix") nodes.push(element("p", t.similar));
  for (const { headword, iast, entries } of answer.headwords) {
    nodes.push(element("h2", iast ? `${headword} (${iast})` : headword, "my"));
    for (const entry of entries)
      nodes.push(
        element("h3", entry.source, "my"),
        element("p", entry.definition, "my"),
      );
  }
  const footer = element("footer");
  footer.append(
    element("strong", t.credits),
    ...answer.credits.map((credit) => element("p", credit)),
  );
  return [...nodes, footer];
}

async function show(): Promise<void> {
  const t = STRINGS[language];
  const mine = ++request;
  document.documentElement.lang = language;
  $("title").textContent = t.title;
  $("language").textContent = t.other;

  $("words").replaceChildren(
    ...(words.length > 1 ? words : []).map(({ word }, i) => {
      const button = element("button", word) as HTMLButtonElement;
      button.type = "button";
      button.setAttribute("aria-pressed", String(i === current));
      button.onclick = () => {
        current = i;
        void show();
      };
      return button;
    }),
  );

  const word = words[current];
  if (!word) return $("result").replaceChildren(element("p", t.hint));
  $("result").replaceChildren(element("p", t.loading));
  try {
    const answer = await lookup(toMyanmar(word));
    if (mine === request) $("result").replaceChildren(...renderAnswer(answer));
  } catch (error) {
    console.error(error);
    if (mine !== request) return;
    const retry = element("button", t.retry) as HTMLButtonElement;
    retry.type = "button";
    retry.onclick = () => void show();
    $("result").replaceChildren(element("p", t.error), retry);
  }
}

function select(value: unknown): void {
  const text = (value as { text?: unknown } | undefined)?.text;
  words = typeof text === "string" ? selectedWords(text) : [];
  current = 0;
}

$("language").onclick = () => {
  language = language === "my" ? "en" : "my";
  void chrome.storage.local.set({ language });
  void show();
};

chrome.storage.session.onChanged.addListener((changes) => {
  if (!changes.lookup) return;
  select(changes.lookup.newValue);
  void show();
});

async function start(): Promise<void> {
  const [local, session] = await Promise.all([
    chrome.storage.local.get("language"),
    chrome.storage.session.get("lookup"),
  ]);
  if (local.language === "en") language = "en";
  select(session.lookup);
  await show();
}

void start();
