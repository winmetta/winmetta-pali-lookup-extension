import { describe, expect, it } from "vitest";
import { MAX_SELECTION, selectedWords } from "../src/selection.js";

describe("selectedWords", () => {
  it("trims punctuation and tells the script", () => {
    expect(selectedWords(" “dhammassa”, ဗုဒ္ဓံ။ ")).toEqual([
      { word: "dhammassa", script: "iast" },
      { word: "ဗုဒ္ဓံ", script: "mymr" },
    ]);
  });

  it("composes decomposed diacritics", () => {
    expect(selectedWords("Pa\u0304l\u0323i")[0].word).toBe("Pāḷi");
  });

  it("drops numbers and over-long selections", () => {
    expect(selectedWords("12 ၁၂")).toEqual([]);
    expect(selectedWords("a".repeat(MAX_SELECTION + 1))).toEqual([]);
  });
});
