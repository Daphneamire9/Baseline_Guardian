# Baseline Guardian — Devpost Submission

## Elevator pitch (≤120 words)
Baseline Guardian makes Baseline (web-features) usable where devs live: editors, commits, and CI. It flags non-Baseline APIs and CSS in JS/TS, CSS, and HTML via a CLI, an ESLint rule, a VS Code extension, a pre-commit hook, and a SARIF report for GitHub code scanning. Teams can enforce **Widely** or **Newly** available Baseline. A tiny site shows a sample scan. Works out of the box on Node ≥18.

## What it does
- Scans code and reports any use of non-Baseline features (pretty, JSON, SARIF).
- ESLint rule gives inline warnings during dev & CI.
- VS Code extension surfaces diagnostics without configuring ESLint.
- Husky hook stops non-Baseline features from being committed (optional).
- CI uploads SARIF and generates a pass/fail badge.

## How we built it
- **Data**: `web-features` (official Baseline dataset).
- **CLI**: TypeScript + Babel (JS/TS), PostCSS (CSS), Cheerio (HTML).
- **ESLint**: custom rule `@baseline/no-nonbaseline-apis`.
- **VS Code**: light regex diagnostics over `web-features`.
- **CI**: GitHub Actions + SARIF + shield SVG generator.

## Challenges
- Mapping feature IDs to friendly API/property names conservatively to avoid false positives.
- Keeping the extension instant without heavy AST parsing.

## What’s next
- Deeper MDN anchors per finding, and sourcemap support.
- Per-target policy (e.g., mobile vs desktop).

## Links
- **Public repo:** https://github.com/Daphneamire9/baseline-guardian
- **Hosted project (demo site):** https://Daphneamire9.github.io/baseline-guardian/
- **License:** MIT (in repo)
- **Video (YouTube):** (to be added)

## Instructions for judges
1. `pnpm i && pnpm build`
2. `pnpm demo:scan` (pretty output)
3. `pnpm demo:scan:sarif` (machine output)
4. Open `packages/vscode-ext` in VS Code and press **F5** to see inline diagnostics in the demo files.

## Team
List teammates on Devpost; ensure they accept invitations before the deadline.

## Preexisting vs new
New project built for this hackathon.

## License
MIT © 2025