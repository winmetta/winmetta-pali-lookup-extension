# Plan: first release

Select an IAST or Myanmar-script Pāḷi word on a web page in Chrome or Edge and see Myanmar definitions in a side panel. Written 2026-12-21.

**Not in this release:** other scripts, PDFs, OCR, Firefox, Safari, phones and an API backend.

## How it works

1. The reader right-clicks a selection and chooses "Look up Pāḷi"; the side panel opens.
2. IAST is converted to Myanmar with `@winmetta/pali-script`.
3. `@winmetta/pali-text` makes the lookup key.
4. The panel fetches the headword file and the inflection file for that key.
5. It shows the direct headword, then the headword behind an inflected form, then "also matches".
6. Several selected words each become a button.

## Design

- **Stack:** Manifest V3 and TypeScript; Vite when the extension needs bundling.
- **Data:** static files under `https://app.winmetta.org/dict-data/<tag>/`, pinned to one dataset release (`v0.2.1` now, `DATA_URL` in `src/lookup.ts` and `host_permissions`). Refuse another headword key version.
- **Permissions:** `contextMenus`, `sidePanel`, `storage` and that data folder only. No page content beyond the selection.
- **Privacy:** the selected text stays in the browser; the server sees only which data file was requested.
- **Language:** Myanmar interface by default, with an English switch. New Myanmar wording gets the Gemini review.
- **Credits:** dictionary names and licences in the panel, including CC BY-SA for OCR entries.

## Stages

| Stage | Work                                           | Where                             | Done when                                                |
| ----- | ---------------------------------------------- | --------------------------------- | -------------------------------------------------------- |
| 0     | Confirm the terms of the inflection data       | `pali-myanmar-dictionaries`       | The terms are written down, or the rows are replaced     |
| 1     | Build inflection lookup files and release them | `pali-myanmar-dictionaries`       | `dhammassa`, `bhikkhave` and `gacchāmi` resolve in tests |
| 2     | Upload the data                                | `winmetta-platform` upload script | The files load from `app.winmetta.org`                   |
| 3     | Repository, CI, hooks and `justfile`           | here                              | The `checks` job passes                                  |
| 4     | Lookup logic, context menu and side panel      | here                              | Unit tests and a browser test pass                       |
| 5     | Try real sites in Chrome and Edge              | here                              | Words on SuttaCentral and tipitaka.org resolve           |
| 6     | Privacy page, store listings, submission       | here and the website              | Both stores approve                                      |

Stages 3 and 4 can start before stage 1, using the headword files. Inflected words resolve after stage 2.

## Risks

- The terms of the `dpr_stem` and `dpr_breakup` inflection rows need confirming upstream (stage 0).
- A rough build had one inflection file of about 3 MB; large files must be split.
- Some inflected words resolve to a verb form such as `ဂစ္ဆတိ`; check that the dictionaries list those.

Uploading data, publishing a data release and submitting to a store each need a maintainer's approval.

## Later

Devanagari, Sinhala, Thai, Khmer, Lao and Tai Tham (as `pali-script` gains them), text PDFs, scanned PDFs and screenshot OCR, Firefox, Android, iPhone and macOS Look Up.
