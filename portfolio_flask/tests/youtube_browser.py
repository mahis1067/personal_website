"""Browser regression checks. Run with a server and Playwright installed.

    python tests/youtube_browser.py http://127.0.0.1:5000 /tmp/youtube-proof
"""
import json
import os
import sys
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

base = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5000"
proof = Path(sys.argv[2] if len(sys.argv) > 2 else "/tmp/youtube-proof")
proof.mkdir(parents=True, exist_ok=True)
launch = {"headless": True}
if os.environ.get("CHROMIUM_EXECUTABLE"):
    launch["executable_path"] = os.environ["CHROMIUM_EXECUTABLE"]

with sync_playwright() as pw:
    browser = pw.chromium.launch(**launch)
    for width in (1280, 390):
        context = browser.new_context(
            viewport={"width": width, "height": 844 if width == 390 else 800},
            device_scale_factor=2, has_touch=width == 390,
        )
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(base + "/cs50x")
        demo = page.locator('#wall a[href*="watch?v=ya8pCMXY52s"]')
        dialog = page.locator(".yt-preview")
        if width == 1280:
            demo.hover()
            expect(dialog).to_be_visible()
            expect(dialog.locator("h3")).to_contain_text("CS50x", timeout=20000)
            assert not dialog.evaluate("(d) => d.matches(':modal')")
            page.screenshot(path=str(proof / f"after-{width}.png"))
            # Moving across to the popup must keep it open.
            dialog.locator(".yt-play").hover()
            page.wait_for_timeout(600)
            expect(dialog).to_be_visible()
            dialog.locator(".yt-close").click()
            # Enter uses the real link and promotes the preview to a modal.
            demo.focus()
            page.keyboard.press("Enter")
        else:
            demo.tap()
        expect(dialog).to_be_visible()
        expect(dialog.locator("h3")).to_contain_text("CS50x", timeout=20000)
        assert dialog.evaluate("(d) => d.matches(':modal')")
        if width == 390:
            page.screenshot(path=str(proof / f"after-{width}.png"))
        rect = dialog.bounding_box()
        assert rect["x"] >= 0 and rect["x"] + rect["width"] <= width
        # Native modal focus must not escape to the page.
        for _ in range(7):
            page.keyboard.press("Tab")
            assert dialog.evaluate("(d) => d.contains(document.activeElement)")
        dialog.locator(".yt-play").click()
        expect(dialog.locator("iframe")).to_have_attribute(
            "src", "https://www.youtube-nocookie.com/embed/ya8pCMXY52s?autoplay=1&playsinline=1&rel=0"
        )
        page.wait_for_timeout(4000)
        page.screenshot(path=str(proof / f"player-{width}.png"))
        # Capture the real embedded response; this does not assert actual playback.
        frames = [{"url": f.url, "text": f.locator("body").inner_text()[:1500]}
                  for f in page.frames if "youtube-nocookie.com" in f.url]
        (proof / f"player-{width}.json").write_text(json.dumps(frames, indent=2))
        page.keyboard.press("Escape")
        expect(dialog).not_to_be_visible()
        expect(dialog.locator("iframe")).to_have_count(0)
        expect(demo).to_be_focused()
        # Channel links still preview unless they carry data-no-preview.
        page.goto(base + "/about")
        page.evaluate("""() => {
          const a = document.createElement('a');
          a.href = 'https://www.youtube.com/@mahi.s1067';
          a.textContent = 'My channel';
          document.body.append(a);
        }""")
        channel = page.get_by_role("link", name="My channel")
        channel.focus()
        page.keyboard.press("Enter")
        expect(dialog.locator("h2")).to_contain_text("Latest uploads", timeout=20000)
        uploads = page.request.get(base + "/api/youtube-preview",
                                   params={"url": "https://www.youtube.com/@mahi.s1067"}).json()["videos"]
        assert 1 <= len(uploads) <= 3
        expect(dialog.locator(".yt-play")).to_have_count(len(uploads))
        expect(dialog.locator("h3").first).to_have_text(uploads[0]["title"])
        dialog.locator("img").evaluate_all(
            "(images) => Promise.all(images.map(image => image.decode().catch(() => {})))"
        )
        page.screenshot(path=str(proof / f"channel-{width}.png"))
        dialog.locator(".yt-play").first.click()
        expect(dialog.locator("iframe")).to_have_attribute(
            "src", f"https://www.youtube-nocookie.com/embed/{uploads[0]['id']}?autoplay=1&playsinline=1&rel=0"
        )
        dialog.locator(".yt-close").click()
        expect(channel).to_be_focused()
        # Newly inserted links need no per-link registration or page reload.
        page.evaluate("""() => {
          const a = document.createElement('a');
          a.href = 'https://youtu.be/ya8pCMXY52s';
          a.textContent = 'Future video';
          document.body.append(a);
        }""")
        page.get_by_role("link", name="Future video").click()
        expect(dialog.locator("h3")).to_contain_text("CS50x", timeout=20000)
        dialog.locator(".yt-close").click()
        # A blocked/private/unavailable video still has a usable original link.
        page.route("**/api/youtube-preview?**", lambda route: route.fulfill(status=502, json={"error": "unavailable"}))
        page.evaluate("""() => {
          const a = document.createElement('a');
          a.href = 'https://youtu.be/abcdefghijk';
          a.textContent = 'Unavailable video';
          document.body.append(a);
        }""")
        page.get_by_role("link", name="Unavailable video").click()
        expect(dialog.locator(".yt-content")).to_contain_text("Preview unavailable")
        expect(dialog.locator(".yt-original")).to_have_attribute("href", "https://youtu.be/abcdefghijk")
        assert not errors, errors
        print(f"PASS {width}px: hover/tap, keyboard modal, focus restore/trap, iframe creation/removal, "
              "real channel uploads, future links and metadata failure")
        context.close()
    browser.close()
