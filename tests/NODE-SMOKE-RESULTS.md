# Node smoke test results

- Date: 2026-12-30
- Command: `npm run test:all`
- JavaScript syntax checks: passed (`js/theme-init.js`, `js/app.js`, `js/project.js`)
- Smoke tests: **9 passed, 0 failed**
- CSS parsing: passed with PostCSS (272 top-level nodes)
- HTML structure sanity check: all four pages parsed without mismatched or unclosed tags

The Chromium layout test is documented separately in `CHROMIUM-RESULTS.md`. It could not run in the current execution environment because Chromium navigation is blocked by an administrator policy; no browser-layout pass is claimed.
