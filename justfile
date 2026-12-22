# Task runner for winmetta-pali-lookup-extension (https://just.systems; installed by the org bootstrap).
# Run `just` with no arguments to list every recipe. Recipes run from the repo root and wrap
# the npm scripts in package.json.
#
# Deliberately NOT here: store submission and anything else that changes live systems.

set quiet

# Show this help (the default when you type `just`).
[private]
default:
    echo "winmetta-pali-lookup-extension: common tasks"
    echo
    echo "Usage: just <recipe> [args]      Example: just test"
    echo "       just --show <recipe>      Show what a recipe runs"
    echo
    just --list --unsorted --list-heading '' --list-prefix '  '

# Install locked dependencies (npm ci) and the git hooks (lefthook install).
[group('setup')]
setup:
    npm ci
    lefthook install

# Compile to dist/.
[group('develop')]
build:
    npm run build

# Run the Vitest unit tests once.
[group('quality')]
test:
    npm test

# Build, then load the extension in Chromium and check the side panel (needs `npx playwright install chromium`).
[group('quality')]
test-browser: build
    npm run test:browser

# Type-check sources and tests (tsc --noEmit).
[group('quality')]
typecheck:
    npm run typecheck

# Run the pre-commit hooks on every file: Markdown, JSON and YAML format, actionlint, typecheck.
[group('quality')]
lint:
    lefthook run pre-commit --all-files

# Everything CI runs, in CI's order.
[group('quality')]
check: lint secrets-history test test-browser

# Scan staged changes for secrets (needs gitleaks).
[group('quality')]
secrets:
    gitleaks git --staged --redact

# Scan the whole git history for secrets (needs gitleaks).
[group('quality')]
secrets-history:
    gitleaks git --redact --no-banner
