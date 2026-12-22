/** A tiny stand-in for the dataset's files, shared by the unit and browser tests. */
export function fixtureFile(path: string, keyVersion = 1): object | null {
  if (path === "index.json") return { keyVersion, startPrefix: 3, split: [] };
  if (path === "sources.json")
    return {
      sources: [
        { id: "a", title: "A", license: "pd", rank: 1 },
        { id: "b", title: "B", license: "sa", rank: 2 },
      ],
      licenses: {
        pd: { name: "Public domain" },
        sa: { name: "CC BY-SA 4.0", attribution: "by B" },
      },
    };
  if (path === "s/1013-1019-1019.json")
    return {
      p: "ဓမမ",
      w: [
        [
          "ဓမမ",
          "ဓမ္မ",
          "dhamma",
          [
            { s: "b", d: "second" },
            { s: "a", d: "first" },
          ],
        ],
        ["ဓမမပဒ", "ဓမ္မပဒ", "dhammapada", [{ s: "a", d: "path" }]],
      ],
    };
  return null;
}
