# winmetta-pali-lookup-extension

A Chrome and Edge extension from [Win Metta](https://winmetta.org/about/): select an IAST or Myanmar-script Pāḷi word on a web page and see Myanmar definitions. Not released yet.

## Try it

1. `npm ci && npm run build`
2. Open `chrome://extensions` (or `edge://extensions`), turn on Developer mode, choose **Load unpacked** and pick the `dist/` folder.
3. Select a Pāḷi word on a web page, right-click and choose **Look up Pāḷi**.

Inflected forms such as `dhammassa` only show similar words for now.

See [docs/plan.md](docs/plan.md) for what the first release will do.

## Development

```bash
just setup    # npm ci and the git hooks
just check    # everything CI runs
```

## Licence

[MIT](LICENSE).
