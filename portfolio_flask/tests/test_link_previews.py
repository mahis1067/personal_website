"""Route-level metadata and no-JavaScript coverage, using only the stdlib."""
import sys
import unittest
from html.parser import HTMLParser
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app import app, load_content


class Document(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.meta = {}
        self.canonical = None
        self.article = []
        self.in_article = False
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "meta":
            self.meta[attrs.get("name", attrs.get("property"))] = attrs.get("content")
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonical = attrs["href"]
        if tag == "article":
            self.in_article = True

    def handle_endtag(self, tag):
        if tag == "article":
            self.in_article = False

    def handle_data(self, data):
        if self.in_article:
            self.article.append(data)

    @property
    def text(self):
        return " ".join(" ".join(self.article).split())


class LinkPreviewTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()
        self.data = load_content()

    def document(self, path, origin="https://portfolio.example"):
        response = self.client.get(path, base_url=origin)
        self.assertEqual(response.status_code, 200)
        self.assertNotIn("claude:search", response.text)
        return Document(response.text)

    def test_every_page_has_unique_descriptions_and_matching_preview_tags(self):
        pages = ["", "about", "gallery", "resume", "projects", "experience"]
        pages += self.data["slugs"] + self.data["eslugs"]
        descriptions = []
        for page in pages:
            with self.subTest(page=page):
                doc = self.document("/" + page + "?tracking=ignored")
                descriptions.append(doc.meta["description"])
                self.assertEqual(doc.meta["description"], doc.meta["og:description"])
                self.assertEqual(doc.meta["description"], doc.meta["twitter:description"])
                self.assertEqual(doc.meta["og:title"], doc.meta["twitter:title"])
                self.assertEqual(doc.canonical, "https://portfolio.example/" + page)
                self.assertEqual(doc.meta["og:url"], doc.canonical)
                self.assertEqual(doc.meta["twitter:card"], "summary")
                if page in ("", "about"):
                    self.assertEqual(doc.meta["og:image"], "https://portfolio.example/static/images/mahi-shah.jpg")
                else:
                    self.assertNotIn("og:image", doc.meta)
                self.assertGreater(len(doc.text), 80)
        self.assertEqual(len(set(descriptions)), 19)

    def test_detail_text_and_links_exist_without_running_scripts(self):
        for slugs, items in [
            (self.data["slugs"], self.data["projects"]),
            (self.data["eslugs"], self.data["experience"]),
        ]:
            for slug, item in zip(slugs, items):
                with self.subTest(slug=slug):
                    response = self.client.get("/" + slug)
                    doc = Document(response.text)
                    self.assertIn(item[0], doc.text)
                    self.assertIn(item[4], doc.text)
                    for label, href in item[6]:
                        self.assertIn(label, doc.text)
                        self.assertIn('href="' + href + '"', response.text)

    def test_section_text_exists_without_running_scripts(self):
        for path, expected in [
            ("/", "Recently built Minigit"),
            ("/about", "Off the keyboard, I play badminton and paint."),
            ("/gallery", "My channel mixes baking, painting and vlogs."),
            ("/resume", "CGPA 3.78/4.0"),
            ("/projects", self.data["projects"][0][4]),
            ("/experience", self.data["experience"][0][4]),
        ]:
            with self.subTest(path=path):
                self.assertIn(expected, self.document(path).text)

    def test_resume_description_preserves_degree_abbreviation(self):
        description = self.document("/resume").meta["description"]
        self.assertIn("BSc. Computer Science Specialist", description)

    def test_request_origin_is_not_hard_coded(self):
        doc = self.document("/about", origin="https://another.example")
        self.assertEqual(doc.canonical, "https://another.example/about")

    def test_existing_preview_image_is_absolute_and_page_specific(self):
        self.data["previews"] = {"curensee": "/static/images/curensee.jpg"}
        with patch("app.load_content", return_value=self.data):
            doc = self.document("/curensee")
            self.assertEqual(doc.meta["og:image"], "https://portfolio.example/static/images/curensee.jpg")
            self.assertEqual(doc.meta["twitter:image"], doc.meta["og:image"])
            self.assertNotIn("og:image", self.document("/about").meta)

    def test_unknown_pages_stay_404(self):
        self.assertEqual(self.client.get("/not-a-page").status_code, 404)


if __name__ == "__main__":
    unittest.main()
