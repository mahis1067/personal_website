"""Videos and photo carousels sit on the right pages and survive missing files."""

import json
import time
from urllib.parse import unquote

import pytest
from playwright.sync_api import expect

import app as portfolio

VIDEOS = {
    "curensee": "9JHAhjnHRhY", "dining-hall": "iNgcA1bl2Rs",
    "growth-tree": "VlsnrLn-KHg", "cs50x": "ya8pCMXY52s",
}


@pytest.fixture
def content(monkeypatch):
    content = portfolio.load_content()
    monkeypatch.setattr(portfolio, "load_content", lambda: content)
    return content


@pytest.mark.parametrize("slug", VIDEOS)
def test_project_shows_and_opens_its_video(page, live_server_url, slug):
    page.goto(f"{live_server_url}/{slug}")
    card = page.locator("#wall .video-card")
    expect(card).to_have_count(1)
    card.click()
    dialog = page.locator(".yt-preview")
    expect(dialog.locator("iframe")).to_have_attribute("src", f"https://www.youtube-nocookie.com/embed/{VIDEOS[slug]}?autoplay=1&playsinline=1&rel=0")
    page.keyboard.press("Escape")
    expect(dialog).not_to_be_visible()
    expect(card).to_be_focused()


def test_beyond_code_has_one_matching_video_per_story(page, live_server_url):
    page.goto(live_server_url + "/gallery")
    for heading, video in [("Badminton", "VSFYUprAOk0"), ("Baking and YouTube", "nvblWqMUhFg")]:
        story = page.locator(".story", has=page.get_by_text(heading, exact=True))
        expect(story.locator(".video-card")).to_have_count(1)
        expect(story.locator(".video-card")).to_have_attribute("data-video", video)
    expect(page.get_by_text("I still play with friends for fun.")).to_be_visible()
    # The channel link must not preview unrelated uploads under Baking.
    page.get_by_role("link", name="My channel").hover()
    page.wait_for_timeout(300)
    expect(page.locator(".yt-preview")).not_to_be_visible()


@pytest.mark.parametrize("width", [1280, 390])
def test_growth_tree_carousel_steps_through_all_photos(page, live_server_url, width):
    page.set_viewport_size({"width": width, "height": 844})
    page.goto(live_server_url + "/growth-tree")
    expect(page.locator(".track img")).to_have_count(7)
    count = page.locator(".count")
    expect(page.get_by_role("button", name="Previous photo")).to_be_disabled()
    for number in range(2, 8):
        page.get_by_role("button", name="Next photo").click()
        expect(count).to_have_text(f"{number} / 7")
    expect(page.get_by_role("button", name="Next photo")).to_be_disabled()
    page.locator(".track").press("ArrowLeft")
    expect(count).to_have_text("6 / 7")
    page.goto(live_server_url + "/gallery")
    expect(page.locator("#wall img[src*='CETA']")).to_have_count(0)


@pytest.mark.parametrize("path", ["gallery", "growth-tree", "cs50x"])
@pytest.mark.parametrize("width", [1280, 390])
def test_boxes_show_everything_without_overlap(page, live_server_url, path, width):
    page.set_viewport_size({"width": width, "height": 844})
    page.goto(f"{live_server_url}/{path}")
    page.evaluate("document.fonts.ready")
    assert page.locator(".story, .detail").evaluate_all("els => els.every(el => el.scrollHeight <= el.clientHeight + 1)")
    overlaps = page.locator("#wall > *").evaluate_all("""els => {
      const boxes = els.map(el => [el.offsetLeft, el.offsetTop, el.offsetLeft + el.offsetWidth, el.offsetTop + el.offsetHeight]);
      return boxes.flatMap((a, i) => boxes.slice(i + 1).filter(b => a[0] < b[2] - 1 && b[0] < a[2] - 1 && a[1] < b[3] - 1 && b[1] < a[3] - 1));
    }""")
    assert overlaps == []


def test_photos_dropped_in_a_folder_join_the_carousel(monkeypatch, tmp_path):
    folder = tmp_path / "Painting_Nails"
    folder.mkdir()
    for name in ("b two.JPG", "a.png", "notes.txt", "raw.HEIC"):
        (folder / name).touch()
    monkeypatch.setattr(portfolio, "PHOTOS", tmp_path)
    listed = len(json.loads(portfolio.CONTENT.read_text(encoding="utf-8"))["albums"]["painting-nails"])
    album = portfolio.load_content()["albums"]["painting-nails"][listed:]
    assert [photo["src"].rsplit("/", 1)[1] for photo in album] == ["a.png", "b%20two.JPG"]


def test_missing_photos_are_removed(page, live_server_url, content):
    good = content["albums"]["growth-tree"][0]
    content["albums"]["painting-nails"] = [{"src": "/static/missing.jpg", "alt": "Missing"}, good]
    content["albums"]["baking"] = [{"src": "/static/missing.jpg", "alt": "Missing"}]
    page.goto(live_server_url + "/gallery")
    expect(page.locator("#wall img[src='/static/missing.jpg']")).to_have_count(0)
    expect(page.locator(".carousel")).to_have_count(1)
    expect(page.locator(".story .controls")).to_be_hidden()
    art = page.get_by_role("link", name="Art page").bounding_box()
    assert page.locator(".carousel").bounding_box()["y"] > art["y"]


def test_cssa_links_to_instagram(page, live_server_url):
    page.goto(live_server_url + "/cssa")
    expect(page.get_by_role("link", name="Instagram")).to_have_attribute("href", "https://www.instagram.com/uoftcssa/")
    expect(page.locator(".track img")).to_have_count(1)


def test_published_files_exist_and_certificates_are_linked(page, live_server_url):
    data = portfolio.load_content()
    files = [photo["src"] for album in data["albums"].values() for photo in album] + list(data["media"].values())
    assert len(files) == len(set(files))
    assert len(data["albums"]["baking"]) == 2  # web copies replace the originals
    for src in files:
        assert (portfolio.CONTENT.parent / unquote(src).lstrip("/")).is_file(), src
    for path, label in [("ccna", "CCNA certificate"), ("cs50x", "CS50x certificate")]:
        page.goto(f"{live_server_url}/{path}")
        link = page.locator(".btns").get_by_role("link", name=label)
        assert page.request.get(live_server_url + link.get_attribute("href")).ok


def test_every_published_file_opens_when_the_host_leaves_paths_encoded(client):
    """Vercel does not decode PATH_INFO; the local server does, which hid this."""
    data = portfolio.load_content()
    files = [photo["src"] for album in data["albums"].values() for photo in album] + list(data["media"].values())
    assert any("%20" in src for src in files)
    for src in files:
        assert client.get("/", environ_overrides={"PATH_INFO": src}).status_code == 200, src


@pytest.mark.parametrize("path", ["/static/%2e%2e/app.py", "/static/..%2fapp.py", "/static/%2e%2e%2fcontent.json"])
def test_encoded_paths_cannot_leave_the_static_folder(client, path):
    assert client.get("/", environ_overrides={"PATH_INFO": path}).status_code == 404


def test_currensee_is_spelled_the_same_everywhere(page, live_server_url):
    for path in ("projects", "curensee", "resume"):
        page.goto(f"{live_server_url}/{path}")
        expect(page.locator("#wall")).to_contain_text("CurrenSee")
        expect(page.locator("#wall")).not_to_contain_text("CurenSee")


@pytest.mark.parametrize("width", [1280, 390])
@pytest.mark.parametrize("path", ["", "about"])
def test_portrait_loads_on_home_and_about(page, live_server_url, path, width):
    page.set_viewport_size({"width": width, "height": 844})
    page.goto(f"{live_server_url}/{path}")
    portrait = page.get_by_role("img", name="Mahi Shah")
    expect(portrait).to_have_count(1)
    portrait.evaluate("img => img.decode()")
    box = portrait.bounding_box()
    assert box["width"] >= 150 and box["height"] >= 150


@pytest.mark.parametrize("width", [1280, 390])
@pytest.mark.parametrize("path, label", [("ccna", "CCNA certificate"), ("cs50x", "CS50x certificate")])
def test_certificate_photo_shows_and_opens_the_pdf(page, live_server_url, path, label, width):
    page.set_viewport_size({"width": width, "height": 844})
    # A slow photo must still end up fully visible, not cut off at the bottom of the box.
    page.route("**/*-certificate.webp", lambda route: (time.sleep(0.6), route.continue_()))
    page.goto(f"{live_server_url}/{path}", wait_until="domcontentloaded")
    photo = page.get_by_role("img", name=label)
    expect(photo).to_have_count(1)
    page.wait_for_function("document.querySelector('.cover img').naturalWidth > 0")
    assert photo.bounding_box()["width"] > 250
    href = page.locator(".cover").get_attribute("href")
    assert href == portfolio.load_content()["media"][label]
    assert page.locator(".detail").evaluate("el => el.scrollHeight <= el.clientHeight + 1")


@pytest.mark.parametrize("size", [(1280, 800), (1536, 730), (1920, 1080)])
def test_beyond_code_is_the_same_scale_as_home(page, live_server_url, size):
    page.set_viewport_size({"width": size[0], "height": size[1]})
    scales, heading_tops = [], []
    for path, box in [("", ".photo"), ("gallery", ".story")]:
        page.goto(f"{live_server_url}/{path}")
        font = page.locator("#wall").evaluate("el => parseFloat(getComputedStyle(el).fontSize)")
        heading_tops.append(page.locator("#wall h1").bounding_box()["y"])
        scales.append((font, page.locator(box).first.bounding_box()["width"]))
    (home_font, home_box), (font, box) = scales
    assert heading_tops[0] == pytest.approx(heading_tops[1], abs=2)
    assert font == pytest.approx(home_font, abs=0.1)
    assert box <= home_box
