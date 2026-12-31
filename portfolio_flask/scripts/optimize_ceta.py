"""Rebuild CETA web copies; originals are deliberately retained.

Run in portfolio_flask with Python packages Pillow and pillow-heif installed:
    python scripts/optimize_ceta.py
EXIF orientation is applied before resizing. Fresh RGB pixels discard all
EXIF (including GPS), XMP and other source metadata.
"""
import json
from pathlib import Path

from PIL import Image, ImageOps
from pillow_heif import register_heif_opener

register_heif_opener()
ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "static/images/photos/CETA"
OUTPUT = SOURCE / "web"


def main():
    OUTPUT.mkdir(exist_ok=True)
    photos = []
    for source in sorted(SOURCE.iterdir()):
        if not source.is_file() or source.suffix.lower() not in {".jpg", ".jpeg", ".heic"}:
            continue
        with Image.open(source) as original:
            oriented = ImageOps.exif_transpose(original).convert("RGB")
            clean = Image.new("RGB", oriented.size)
            clean.paste(oriented)
            for size in (640, 1280):
                image = clean.copy()
                image.thumbnail((size, size), Image.Resampling.LANCZOS)
                filename = f"ceta-{len(photos) + 1:02d}-{size}.webp"
                image.save(OUTPUT / filename, "WEBP", quality=80, method=6)
                if size == 640:
                    small_width = image.width
                if size == 1280:
                    width, height = image.size
            photos.append({
                "src": f"/static/images/photos/CETA/web/ceta-{len(photos) + 1:02d}-1280.webp",
                "small": f"/static/images/photos/CETA/web/ceta-{len(photos) + 1:02d}-640.webp",
                "width": width,
                "height": height,
                "smallWidth": small_width,
                "alt": f"CETA photo {len(photos) + 1}",
            })
    content_file = ROOT / "content.json"
    content = json.loads(content_file.read_text())
    # Preserve reviewed descriptions on subsequent runs.
    for photo, previous in zip(photos, content.get("cetaPhotos", [])):
        photo["alt"] = previous["alt"]
    content["cetaPhotos"] = photos
    content_file.write_text(json.dumps(content, indent=2, ensure_ascii=False) + "\n")
    print(f"Generated {len(photos)} photos in two sizes; source files unchanged.")


if __name__ == "__main__":
    main()
