"""Shared route inventory and a real local server for browser smoke tests."""

import sys
from pathlib import Path
from threading import Thread

import pytest
from werkzeug.serving import make_server

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app import SECTIONS, app, load_content  # noqa: E402


def page_cases():
    """Read the content inventory so new detail pages are covered automatically."""
    data = load_content()
    return [
        ("/", "Mahi"),
        *((f"/{slug}", title) for slug, title in SECTIONS.items()),
        *(
            (f"/{slug}", project[0].split(",")[0])
            for slug, project in zip(data["slugs"], data["projects"], strict=True)
        ),
        *(
            (f"/{slug}", title)
            for slug, title in zip(data["eslugs"], data["eshort"], strict=True)
        ),
    ]


PAGES = page_cases()


@pytest.fixture
def client():
    app.config.update(TESTING=True)
    with app.test_client() as client:
        yield client


@pytest.fixture(scope="session")
def live_server_url():
    # Port 0 avoids conflicts and the server is ready before browsers connect.
    server = make_server("127.0.0.1", 0, app, threaded=True)
    thread = Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        yield f"http://127.0.0.1:{server.server_port}"
    finally:
        server.shutdown()
        thread.join(timeout=5)
        server.server_close()


@pytest.fixture
def script_errors(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on(
        "console",
        lambda message: errors.append(message.text)
        if message.type == "error" and "Failed to load resource" not in message.text
        else None,
    )
    yield errors
    assert not errors, "Browser script errors:\n" + "\n".join(errors)
