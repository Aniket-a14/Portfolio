"""Browser checks for a running production build of the portfolio."""
import argparse
import re
from pathlib import Path
from time import monotonic
from urllib.parse import urljoin

from playwright.sync_api import expect, sync_playwright


DARK_CLASS = re.compile(r"\bdark\b")
FILM_SOURCE = re.compile(r".+")
SLUGS = ("sra", "ai-friend", "wizard-w2", "crime-analysis-project")
VIEWPORTS = (("desktop", 1440, 900), ("tablet", 768, 900), ("mobile", 390, 844), ("small-mobile", 320, 700))


def check_homepage(browser, base_url, name, width, height, output):
    page = browser.new_page(
        viewport={"width": width, "height": height},
        reduced_motion="reduce",
        color_scheme="light",
        is_mobile="mobile" in name,
        has_touch=name != "desktop",
    )
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    try:
        page.goto(base_url, wait_until="domcontentloaded")
        expect(page.locator("main")).to_be_visible()
        page.evaluate("document.fonts.ready")
        expect(page.get_by_role("heading", level=1)).to_have_text("Aniket Saha")
        work = page.locator("#projects")
        hero_link = page.get_by_role("link", name="Explore the work")
        expect(hero_link).to_be_in_viewport()
        work_top = work.bounding_box()["y"]
        assert work_top <= height, f"Selected work starts at y={work_top}, below {height}"
        assert page.evaluate("document.documentElement.scrollWidth") == width
        assert page.locator("#projects article").count() == len(SLUGS)
        for slug in SLUGS:
            expect(work.locator(f'a[href="/project/{slug}"]')).to_be_visible()
        if output:
            page.screenshot(path=output / f"{name}-cover.png")
            page.evaluate("window.scrollTo({top: document.querySelector('#projects').offsetTop - 80, behavior: 'instant'})")
            expect(work.get_by_role("heading", name="Selected work")).to_be_in_viewport()
            page.screenshot(path=output / f"{name}-work.png")
            page.evaluate("window.scrollTo({top: 0, behavior: 'instant'})")

        player = page.get_by_role("region", name="Music player")
        expect(player).not_to_be_visible()
        soundtrack = page.get_by_role("button", name="Open soundtrack")
        soundtrack.click()
        expect(player).to_be_visible()
        page.keyboard.press("Escape")
        expect(player).not_to_be_visible()
        expect(soundtrack).to_be_focused()

        hero_link.click()
        expect(work.get_by_role("heading", name="Selected work")).to_be_in_viewport()
        if name == "desktop":
            check_desktop_actions(page, base_url)
        assert not errors, errors
        print(f"{name}: all four case studies visible, work starts at y={round(work_top)}")
    finally:
        page.close()


def check_desktop_actions(page, base_url):
    page.get_by_role("button", name="Switch to dark mode").first.click()
    expect(page.locator("html")).to_have_class(DARK_CLASS)
    page.wait_for_function("!document.documentElement.hasAttribute('data-vt')")

    film_button = page.get_by_role("button", name="Watch the portfolio film")
    if film_button.count():
        film = page.get_by_role("dialog", name="Portfolio film")
        expect(film).not_to_be_visible()
        film_button.click()
        expect(film).to_be_visible()
        video = page.locator("#trailer video")
        expect(video).to_have_attribute("src", FILM_SOURCE)
        page.keyboard.press("Escape")
        expect(film).not_to_be_visible()
        expect(video).to_have_js_property("paused", True)
    else:
        print("Film unavailable in this build because the film URL was not configured.")

    page.locator('#projects a[href="/project/sra"]').click()
    page.wait_for_url("**/project/sra")
    expect(page.locator("main h1")).to_contain_text("Smart Requirements Analyzer")
    for slug in SLUGS:
        response = page.request.get(urljoin(base_url, f"/project/{slug}"))
        assert response.ok, f"{slug}: unexpected HTTP {response.status}"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url", help="URL of the running portfolio")
    parser.add_argument("--output", type=Path, help="Optional directory for screenshots")
    parser.add_argument("--channel", help="Browser channel, for example chrome")
    args = parser.parse_args()
    if args.output:
        args.output.mkdir(parents=True, exist_ok=True)

    start = monotonic()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel=args.channel)
        try:
            for viewport in VIEWPORTS:
                check_homepage(browser, args.url, *viewport, args.output)
            if args.output:
                dark_page = browser.new_page(viewport={"width": 1440, "height": 900}, color_scheme="dark")
                dark_page.goto(args.url, wait_until="domcontentloaded")
                expect(dark_page.locator("html")).to_have_class(DARK_CLASS)
                dark_page.evaluate("document.fonts.ready")
                dark_page.screenshot(path=args.output / "desktop-dark.png")
                dark_page.close()
        finally:
            browser.close()
    print(f"Homepage checks passed in {monotonic() - start:.1f}s")
