"""Published media fills its card, and a missing file never leaves a broken box."""

import pytest
from playwright.sync_api import expect

import app as portfolio


@pytest.fixture
def media_content(monkeypatch):
    content = portfolio.load_content()
    monkeypatch.setattr(portfolio, "load_content", lambda: content)
    return content


def test_missing_media_is_removed(page, live_server_url, media_content):
    media_content["media"] = {"Photo 1": "/static/missing.jpg"}
    page.goto(live_server_url + "/gallery")
    expect(page.locator("#wall img[src='/static/missing.jpg']")).to_have_count(0)
    expect(page.locator("#wall .f")).to_have_count(0)
    expect(page.get_by_text("I don’t have powerful smashes")).to_be_visible()


def test_published_media_fits_its_card(page, live_server_url, media_content):
    media_content["media"] = {"Photo 1": media_content["cetaPhotos"][0]["src"]}
    page.goto(live_server_url + "/gallery")
    photo = page.locator("#wall .f img.attachment")
    expect(photo).to_be_visible()
    assert photo.evaluate("img => img.getBoundingClientRect().width <= img.parentElement.getBoundingClientRect().width")


def test_ceta_photos_use_the_desktop_grid(page, live_server_url):
    page.set_viewport_size({"width": 1440, "height": 1000})
    page.goto(live_server_url + "/gallery")
    columns = page.locator(".ceta-photos").evaluate("el => getComputedStyle(el).gridTemplateColumns.split(' ').length")
    assert columns == 3
