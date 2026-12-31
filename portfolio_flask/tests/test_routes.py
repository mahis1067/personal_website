"""HTTP checks alone cannot catch an empty, JavaScript-rendered wall."""

import pytest

from conftest import PAGES


@pytest.mark.parametrize("path,_heading", PAGES, ids=[p for p, _ in PAGES])
def test_known_page_returns_html(client, path, _heading):
    response = client.get(path)
    assert response.status_code == 200
    assert response.mimetype == "text/html"


def test_unknown_page_returns_404(client):
    assert client.get("/this-page-does-not-exist").status_code == 404
