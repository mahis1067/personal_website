"""Render every route on desktop and mobile, not just its shared HTML shell."""

import re

import pytest
from playwright.sync_api import expect

from conftest import PAGES, load_content


@pytest.mark.parametrize("viewport", [(1440, 1000), (390, 844)], ids=["desktop", "mobile"])
@pytest.mark.parametrize("path,heading", PAGES, ids=[p for p, _ in PAGES])
def test_every_page_renders(page, live_server_url, script_errors, path, heading, viewport):
    page.set_viewport_size({"width": viewport[0], "height": viewport[1]})
    response = page.goto(live_server_url + path)
    assert response.status == 200
    wall = page.locator("#wall")
    expect(wall.get_by_role("heading", level=1)).to_have_text(heading)
    expect(wall.locator(":scope > :not(.head)").first).to_be_visible()
    expect(wall).not_to_have_text(re.compile(r"^\s*$"))


def test_unknown_page_is_a_browser_404(page, live_server_url, script_errors):
    response = page.goto(live_server_url + "/this-page-does-not-exist")
    assert response.status == 404
    expect(page.get_by_role("heading", level=1)).to_have_text("Not Found")


def test_client_side_navigation_and_back(page, live_server_url, script_errors):
    # Exercise pushState/popstate as well as direct page loads.
    page.emulate_media(reduced_motion="reduce")
    page.goto(live_server_url + "/")
    page.locator('#wall a[href="/projects"]').click()
    expect(page).to_have_url(live_server_url + "/projects")
    expect(page.get_by_role("heading", level=1)).to_have_text("Projects")
    page.go_back()
    expect(page).to_have_url(live_server_url + "/")
    expect(page.get_by_role("heading", level=1)).to_have_text("Mahi")


def test_home_photo_caption_and_first_visit_animation(page, live_server_url, script_errors):
    page.goto(live_server_url + "/")
    photo = page.locator("#wall .photo")
    expect(photo).to_contain_text("Always looking to learn something new :)")
    expect(page.locator("#wall > .intro-in").first).to_have_css("animation-name", "float-in")

    expect(page.locator("#wall")).to_contain_text("Certificates")
    expect(page.locator('#wall a[href="/ccna"]')).to_have_count(1)
    expect(page.locator('#wall a[href="/cs50x"]')).to_have_count(1)

    page.set_viewport_size({"width": 390, "height": 844})
    player = page.locator('iframe[title="My song of the day"]')
    expect(player).to_have_count(1)
    song_id = player.get_attribute("src").split("/track/")[1].split("?")[0]
    assert song_id in load_content()["spotify"]["tracks"]
    dock = page.locator(".spotify-dock")
    expect(dock).to_have_css("position", "fixed")
    box = dock.bounding_box()
    assert box is not None and box["x"] == 0 and box["width"] == 390
    expect(player).to_have_attribute("allow", re.compile("encrypted-media"))
    expect(dock.get_by_role("link", name="Full song")).to_have_attribute(
        "href", f"https://open.spotify.com/track/{song_id}"
    )
    expect(dock.get_by_role("link", name="Top 50 playlist")).to_have_attribute(
        "href", load_content()["spotify"]["playlistUrl"]
    )

    original_src = player.get_attribute("src")
    player.evaluate("(el) => { el.dataset.persistCheck = 'same-player'; }")
    page.emulate_media(reduced_motion="reduce")
    page.locator('#wall a[href="/projects"]').click()
    expect(page).to_have_url(live_server_url + "/projects")
    expect(player).to_have_attribute("src", original_src)
    expect(player).to_have_attribute("data-persist-check", "same-player")

    page.reload()
    expect(page.locator("#wall > .intro-in")).to_have_count(0)
