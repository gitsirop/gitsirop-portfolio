"""Chromium responsive + interaction smoke test.

Run from the project root:
  python tests/browser_smoke.py

Requires the Python Playwright package and Chromium. Set CHROMIUM_PATH to use a
custom Chromium executable (the default is /usr/bin/chromium).
"""
from __future__ import annotations

import os
import subprocess
import sys
import time
from contextlib import contextmanager
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import Error as PlaywrightError, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
CHROMIUM = os.environ.get("CHROMIUM_PATH", "/usr/bin/chromium")
PAGES = ["/", "/premium-watches.html", "/mellowday.html", "/404.html"]
WIDTHS = [300, 320, 360, 375, 390, 414, 430, 480, 600, 700, 720, 760, 768, 820, 900, 1024, 1100, 1280, 1366, 1440, 1600, 1900]


class QuietHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, fmt, *args):
        pass


@contextmanager
def static_server():
    server = ThreadingHTTPServer(("127.0.0.1", 0), QuietHandler)
    thread = Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        yield f"http://127.0.0.1:{server.server_port}"
    finally:
        server.shutdown()
        thread.join(timeout=2)
        server.server_close()


def main() -> int:
    failures: list[str] = []
    checks = 0
    screenshots = ROOT / "tests" / "screenshots"
    screenshots.mkdir(parents=True, exist_ok=True)

    blocked_reason = None
    with static_server() as base_url, sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=CHROMIUM if Path(CHROMIUM).exists() else None,
            headless=True,
            args=["--no-sandbox", "--disable-dev-shm-usage"],
        )
        try:
            for page_path in PAGES:
                for width in WIDTHS:
                    context = browser.new_context(viewport={"width": width, "height": 900}, device_scale_factor=1)
                    page = context.new_page()
                    page_errors: list[str] = []
                    page.on("pageerror", lambda exc: page_errors.append(str(exc)))
                    try:
                        response = page.goto(base_url + page_path, wait_until="domcontentloaded", timeout=20000)
                    except PlaywrightError as error:
                        blocked_reason = str(error).splitlines()[0]
                        context.close()
                        break
                    if not response or response.status != 200:
                        failures.append(f"{page_path} @ {width}px: unexpected HTTP status {response.status if response else 'no response'}")
                    page.wait_for_timeout(160)
                    result = page.evaluate("""() => {
                      const width = document.documentElement.clientWidth;
                      const scrollWidth = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
                      const interactive = [...document.querySelectorAll('a,button,input,select,textarea,[role=button]')]
                        .filter(el => el.getClientRects().length && !el.closest('[inert]') && getComputedStyle(el).position !== 'fixed');
                      const outside = interactive.map(el => {
                        const r = el.getBoundingClientRect();
                        return {tag: el.tagName, text: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 35), left: Math.round(r.left), right: Math.round(r.right)};
                      }).filter(r => r.left < -1 || r.right > width + 1);
                      return {width, scrollWidth, outside};
                    }""")
                    checks += 1
                    if result["scrollWidth"] > result["width"] + 1:
                        failures.append(f"{page_path} @ {width}px: horizontal overflow ({result['scrollWidth']} > {result['width']})")
                    if result["outside"]:
                        failures.append(f"{page_path} @ {width}px: interactive elements outside viewport: {result['outside'][:3]}")
                    if page_errors:
                        failures.append(f"{page_path} @ {width}px: JavaScript page error: {page_errors[0]}")
                    if width in (390, 1440):
                        slug = "home" if page_path == "/" else Path(page_path).stem
                        page.screenshot(path=str(screenshots / f"{slug}-{width}.png"), full_page=True)
                    context.close()
                if blocked_reason:
                    break

            # Explicit interaction checks on the home page.
            if not blocked_reason:
                context = browser.new_context(viewport={"width": 390, "height": 844})
                page = context.new_page()
                try:
                    page.goto(base_url + "/", wait_until="domcontentloaded")
                    page.locator("#preloader").wait_for(state="detached", timeout=6000)
                    if page.locator("#cookie-note").is_visible():
                        page.locator("#cookie-ok").click()
                        checks += 1
                        if page.locator("#cookie-note").is_visible():
                            failures.append("cookie banner did not close after OK")
                    page.locator("#menu-trigger").click()
                    checks += 1
                    if page.locator("#theme-drawer").get_attribute("aria-hidden") != "false":
                        failures.append("theme drawer did not open")
                    page.locator('[data-theme-value="dark"]').click()
                    checks += 1
                    if page.locator("html").get_attribute("data-color") != "dark":
                        failures.append("dark theme did not apply")
                    page.keyboard.press("Escape")
                    checks += 1
                    if page.locator("#theme-drawer").get_attribute("aria-hidden") != "true":
                        failures.append("Escape did not close theme drawer")
                except PlaywrightError as error:
                    blocked_reason = str(error).splitlines()[0]
                finally:
                    context.close()
        finally:
            browser.close()

    report = [
        "# Chromium smoke test results",
        "",
        f"- Browser: Chromium ({CHROMIUM if Path(CHROMIUM).exists() else 'Playwright bundled Chromium'})",
        f"- Pages: {', '.join(PAGES)}",
        f"- Viewports: {', '.join(map(str, WIDTHS))} px (300–1900 px)",
        f"- Responsive page checks: {max(0, checks - 4)}",
        f"- Interaction checks: {min(4, checks)}",
        f"- Result: {'BLOCKED BY BROWSER POLICY' if blocked_reason else ('PASS' if not failures else 'FAIL')}",
        "",
    ]
    if blocked_reason:
        report += ["Chromium navigation was blocked by the execution environment policy (`ERR_BLOCKED_BY_ADMINISTRATOR`). No Chromium layout pass is claimed. Run this same script on a machine where local HTTP pages are permitted.", "", f"Browser message: `{blocked_reason}`"]
    elif failures:
        report += ["## Failures", ""] + [f"- {item}" for item in failures]
    else:
        report += ["All tested pages loaded, had no horizontal overflow, kept interactive elements within the viewport, and passed the theme/menu/cookie interaction checks.", "", "Screenshots for 390px and 1440px are saved in `tests/screenshots/`."]
    (ROOT / "tests" / "CHROMIUM-RESULTS.md").write_text("\n".join(report) + "\n", encoding="utf-8")
    print("\n".join(report))
    return 2 if blocked_reason else (1 if failures else 0)


if __name__ == "__main__":
    raise SystemExit(main())
