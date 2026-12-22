import { describe, expect, it } from "vitest";
import { createDictionary, shardStem, toMyanmar } from "../src/lookup.js";
import { fixtureFile } from "./fixtures.js";

function dictionary(keyVersion = 1) {
  const requested: string[] = [];
  const lookup = createDictionary("https://data.test", async (url) => {
    const path = url.replace("https://data.test/", "");
    requested.push(path);
    const body = fixtureFile(path, keyVersion);
    return body
      ? new Response(JSON.stringify(body))
      : new Response("", { status: 404 });
  });
  return { lookup, requested };
}

describe("lookup", () => {
  it("converts IAST and finds the headword", async () => {
    const { lookup, requested } = dictionary();
    const query = toMyanmar({ word: "Dhamma", script: "iast" });
    const answer = await lookup(query);
    expect(query).toBe("ဓမ္မ");
    expect(answer.match).toBe("exact");
    expect(answer.headwords[0].entries.map((e) => e.definition)).toEqual([
      "first",
      "second",
    ]);
    expect(answer.credits).toContain("B · CC BY-SA 4.0 · by B");
    expect(requested).toContain("s/1013-1019-1019.json");
  });

  it("offers similar words and reports a missing word", async () => {
    const { lookup } = dictionary();
    expect((await lookup("ဓမမပ")).match).toBe("prefix");
    expect((await lookup("ကကက")).match).toBe("none");
  });

  it("refuses data made with another key version", async () => {
    await expect(dictionary(2).lookup("ဓမ္မ")).rejects.toThrow("key version");
  });

  it("follows split prefixes to the file", () => {
    const index = { startPrefix: 3, split: ["ပရိ"] };
    expect(shardStem("ပရိ", index)).toBe("1015-101b-102d_");
    expect(shardStem("ပရိက", index)).toBe("1015-101b-102d-1000");
  });
});
