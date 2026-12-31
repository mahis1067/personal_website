"""CETA asset regression tests; run with unittest discovery."""
import json
import struct
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def chunks(path):
    data = path.read_bytes()
    assert data[:4] == b"RIFF" and data[8:12] == b"WEBP"
    offset = 12
    while offset < len(data):
        tag = data[offset:offset + 4]
        length = struct.unpack_from("<I", data, offset + 4)[0]
        yield tag
        offset += 8 + length + length % 2


class CetaPhotosTest(unittest.TestCase):
    def test_seven_web_photos_with_responsive_sizes(self):
        photos = json.loads((ROOT / "content.json").read_text())["albums"]["growth-tree"]
        self.assertEqual(len(photos), 7)
        self.assertEqual(len({p["src"] for p in photos}), 7)
        for photo in photos:
            self.assertTrue(photo["alt"].startswith("Growth Tree"))
            self.assertGreater(photo["smallWidth"], 0)
            self.assertLess(photo["smallWidth"], photo["width"])
            self.assertLessEqual(max(photo["width"], photo["height"]), 1280)
            for key in ("src", "small"):
                path = ROOT / photo[key].lstrip("/")
                self.assertTrue(path.is_file(), path)
                self.assertLess(path.stat().st_size, 120_000)
                self.assertNotIn(b"EXIF", list(chunks(path)))
                self.assertNotIn(b"XMP ", list(chunks(path)))

    def test_original_photos_are_retained(self):
        originals = [
            p for p in (ROOT / "static/images/photos/CETA").iterdir()
            if p.is_file() and p.suffix.lower() in {".jpg", ".jpeg", ".heic"}
        ]
        self.assertEqual(len(originals), 7)
        self.assertEqual(sum(p.suffix.lower() == ".heic" for p in originals), 2)


if __name__ == "__main__":
    unittest.main()
