# Chromium smoke test results

- Browser: Chromium (/usr/bin/chromium)
- Pages: /, /premium-watches.html, /mellowday.html, /404.html
- Viewports: 300, 320, 360, 375, 390, 414, 430, 480, 600, 700, 720, 760, 768, 820, 900, 1024, 1100, 1280, 1366, 1440, 1600, 1900 px (300–1900 px)
- Responsive page checks: 0
- Interaction checks: 0
- Result: BLOCKED BY BROWSER POLICY

Chromium navigation was blocked by the execution environment policy (`ERR_BLOCKED_BY_ADMINISTRATOR`). No Chromium layout pass is claimed. Run this same script on a machine where local HTTP pages are permitted.

Browser message: `Page.goto: net::ERR_BLOCKED_BY_ADMINISTRATOR at http://127.0.0.1:41523/`
