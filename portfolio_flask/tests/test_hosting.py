"""Hosting checks: no debug server or external services required."""

import json
import os
from pathlib import Path
import runpy
import tempfile
import unittest
from unittest.mock import patch

from app import SECTIONS, app, load_content


APP_DIR = Path(__file__).resolve().parents[1]


class HostingTests(unittest.TestCase):
    def test_vercel_uses_flask_preset(self):
        config = json.loads((APP_DIR / "vercel.json").read_text())
        self.assertEqual(config["framework"], "flask")

    def test_import_is_not_in_debug_mode(self):
        self.assertFalse(app.debug)

    def test_direct_run_does_not_enable_debug(self):
        with patch("flask.Flask.run") as run:
            runpy.run_path(str(APP_DIR / "app.py"), run_name="__main__")
        run.assert_called_once_with()

    def test_pages_and_assets_work_without_debug_server_from_another_directory(self):
        previous_cwd = Path.cwd()
        try:
            with tempfile.TemporaryDirectory() as directory:
                os.chdir(directory)
                data = load_content()
                pages = ["", *SECTIONS, *data["slugs"], *data["eslugs"]]
                with app.test_client() as client:
                    for page in pages:
                        with self.subTest(page=page):
                            response = client.get("/" + page)
                            self.assertEqual(response.status_code, 200)
                            self.assertIn(b'<main id="wall">', response.data)
                    assets = {
                        "css/style.css": "text/css",
                        "js/site.js": "javascript",
                        "Mahi_Shah_Resume.pdf": "application/pdf",
                    }
                    # Exercise nested image paths, including spaces/parentheses.
                    photo = next(
                        (APP_DIR / "static/images/photos/CETA").glob("*.jpg")
                    )
                    assets[photo.relative_to(APP_DIR / "static").as_posix()] = "image/jpeg"
                    for asset, content_type in assets.items():
                        with self.subTest(asset=asset):
                            response = client.get("/static/" + asset)
                            self.assertEqual(response.status_code, 200)
                            self.assertIn(content_type, response.content_type)
                            self.assertTrue(response.data)
                            response.close()
                    self.assertEqual(client.get("/not-a-real-page").status_code, 404)
                    self.assertEqual(
                        client.get("/static/not-a-real-file.css").status_code, 404
                    )
        finally:
            os.chdir(previous_cwd)


if __name__ == "__main__":
    unittest.main()
