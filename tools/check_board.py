"""Run from a checkout with Python Playwright and Chromium installed."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import expect, sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check(page):
    note = page.locator("#tip-note")
    expect(note).to_be_hidden()
    page.locator("#intro .primary").click()
    expect(note).to_have_attribute("data-tip", "county", timeout=30000)
    expect(page.locator(".tip-focus")).to_be_visible()
    note.locator(".ack").click()
    expect(note).to_have_attribute("data-tip", "roll")
    note.locator(".off").click()
    expect(page.locator(".tip-notice")).to_contain_text("Tips off")
    expect(page.locator(".tip-log details")).to_have_count(2)
    page.reload()
    page.locator("#cover").click()
    expect(page.locator(".tip-settings select")).to_have_value("off")
    page.locator(".tip-settings button").click()
    expect(note).to_have_attribute("data-tip", "county", timeout=30000)
    expect(page.locator(".tip-log details")).to_have_count(0)
    for name in ('county', 'roll', 'skills', 'ahead', 'seal'):
        expect(note).to_have_attribute("data-tip", name)
        expect(page.locator(".tip-focus")).to_be_visible()
        note.locator(".ack").click()
    expect(note).to_be_hidden()
    expect(page.locator(".tip-log details")).to_have_count(5)
    page.emulate_media(reduced_motion="reduce")
    page.click('#sign')
    expect(note).to_have_attribute('data-tip', 'review')
    note.locator('.ack').click()
    page.click('#undo')
    page.click('#sign')
    expect(page.locator('#stakes')).to_contain_text('Period 2')
    expect(note).to_be_hidden()
    page.emulate_media(reduced_motion="no-preference")
    page.click('#cover')
    page.select_option('.tip-settings select', 'off')
    page.click('#intro .primary')
    expect(page.locator(READY).first).to_be_visible(timeout=30000)
    for width in (320, 1280, 390):
        page.set_viewport_size({"width": width, "height": 844})
        assert page.evaluate("document.body.scrollWidth <= innerWidth")

    def sign(mode="normal", cue=None):
        page.locator(SIGN).click()
        skip = page.locator("#skip")
        if mode == "instant":
            expect(skip).to_be_hidden(timeout=150)
        else:
            expect(skip).to_be_visible()
            if cue:
                page.wait_for_function("selector => !!document.querySelector(selector)", arg=cue, timeout=3200)
            if mode == "tap":
                page.mouse.click(20, 140)
            elif mode == "escape":
                page.keyboard.press("Escape")
            elif mode == "reduce":
                page.emulate_media(reduced_motion="reduce")
            expect(skip).to_be_hidden(timeout=3500 if mode == "normal" else 600)
        expect(page.locator("main[inert], .playing, .flying")).to_have_count(0)

    click = page.click
    expect(page.locator('#outposts')).to_be_hidden()
    click('[data-site="0"]')
    expect(page.locator('[data-order="a"]')).to_have_count(0)
    click('#settings')
    click('[data-start="15"]')
    expect(page.locator('#outposts')).to_be_visible()
    click('[data-site="8"]')
    expect(page.locator('#rail .sits')).to_have_count(4)
    expect(page.locator('#echo .old').first).to_be_visible()
    expect(page.locator('#forecast')).to_contain_text('Review 18')
    click('[data-sitting="2"]')
    expect(page.locator('#paths [marker-end]').first).to_be_attached()
    sign(cue='.traveller')
    sign('escape')
    sign(cue='.reviewStamp')
    expect(page.locator('#stakes')).to_contain_text('Period 19')
    click('#undo')
    for mode in ("tap", "reduce", "instant"):
        sign(mode)
    expect(page.locator('#stakes')).to_contain_text('Period 21')


READY, SIGN = "#cities button", "#sign"


def main():
    root = Path(__file__).resolve().parents[1]
    handler = partial(Handler, directory=str(root))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=which("chromium"))
        page = browser.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        try:
            page.goto(f"http://127.0.0.1:{server.server_port}/")
            check(page)
            assert not errors, errors
        finally:
            browser.close()
            server.shutdown()


if __name__ == "__main__":
    main()
