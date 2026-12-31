"""Render every route on desktop and mobile, not just its shared HTML shell."""

import re

import pytest
from playwright.sync_api import expect

from conftest import PAGES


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
