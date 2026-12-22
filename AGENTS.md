# AGENTS.md: Win Metta Pāḷi lookup extension (`winmetta/winmetta-pali-lookup-extension`)

A Chrome and Edge extension that looks up a selected Pāḷi word and shows Myanmar definitions. Read [../.github/AGENTS.md](../.github/AGENTS.md) for organization-wide rules and [docs/plan.md](docs/plan.md) for the plan.

## Rules

- **No API backend** for lookup: static dataset files only. The selected text never leaves the browser.
- **Least permissions.** Do not add a permission or host without a reason written in the pull request. No remote code.
- **No dictionary data in this repository.** It comes from [pali-myanmar-dictionaries](https://github.com/winmetta/pali-myanmar-dictionaries) releases.
- **Myanmar text is Unicode only**, never Zawgyi.
- Submitting to a browser store is a release and needs a maintainer's approval each time.

## Layout and commands

`src/` holds the TypeScript, `tests/` the Vitest tests. `just` lists the recipes; `just check` runs what CI runs (`npm ci`, `npm test`, `npm run typecheck`, `npm run build`).

## Conventions

Tools are pinned in `mise.toml`. Use Conventional Commits, run `local-change-review` before committing and install the hooks with `just setup`. Dependabot runs monthly; Node.js is pinned by hand in `mise.toml` and `.github/workflows/ci.yml`.
