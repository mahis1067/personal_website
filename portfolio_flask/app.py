import json
from pathlib import Path
from urllib.parse import quote, unquote_to_bytes, urljoin

from flask import Flask, abort, render_template, url_for

from youtube_preview import youtube

app = Flask(__name__)
app.register_blueprint(youtube)


class DecodePath:
    """Vercel passes paths still percent-encoded, so files with spaces were not found."""

    def __init__(self, wsgi_app):
        self.wsgi_app = wsgi_app

    def __call__(self, environ, start_response):
        path = environ.get("PATH_INFO", "")
        if "%" in path:
            environ["PATH_INFO"] = unquote_to_bytes(path.encode("latin-1")).decode("latin-1")
        return self.wsgi_app(environ, start_response)


app.wsgi_app = DecodePath(app.wsgi_app)
CONTENT = Path(__file__).parent / "content.json"
PHOTOS = Path(__file__).parent / "static/images/photos"
PHOTO_TYPES = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"}
SECTIONS = {
    "about": "About me",
    "gallery": "Beyond code",
    "resume": "Resume",
    "experience": "Experience",
    "projects": "Projects",
}


def load_content():
    data = json.loads(CONTENT.read_text(encoding="utf-8"))
    add_folder_photos(data)
    return data


def add_folder_photos(data):
    """Photos dropped in static/images/photos/<page or gallery id>/ join its carousel."""
    names = {item["id"]: item["title"] for item in data["gallery"]}
    names.update((slug, item[0].split(",")[0]) for slug, item in zip(data["slugs"], data["projects"]))
    names.update(zip(data["eslugs"], data["eshort"]))
    for folder in sorted(PHOTOS.iterdir()):
        # "CSSA" and "painting_nails" are fine for "cssa" and "painting-nails".
        key = folder.name.lower().replace("_", "-").replace(" ", "-")
        if key not in names or not folder.is_dir():
            continue
        album = data["albums"].setdefault(key, [])
        # "original" marks a full-size upload that a smaller web copy stands in for.
        listed = {photo[field] for photo in album for field in ("src", "original") if field in photo}
        for file in sorted(folder.iterdir(), key=lambda f: f.name.lower()):
            src = f"/static/images/photos/{quote(folder.name)}/{quote(file.name)}"
            if file.suffix.lower() in PHOTO_TYPES and src not in listed:
                album.append({"src": src, "alt": f"{names[key]}, photo {len(album) + 1}"})


# Keep this copy aligned with the existing text in static/js/site.js.
INTRO = {
    "home": "Computer Science student at U of T seeking a software engineering internship.",
    "about": "Computer Science Specialist at U of T (2025 to 2029), from Brampton. Dean’s List 2026. Off the keyboard, I play badminton and paint.",
    "gallery": "The pieces that don’t fit on a resume.",
    "resume": "BSc. Computer Science Specialist, University of Toronto, 2025 to 2029. CGPA 3.78/4.0",
    "experience": "Where I’ve contributed.",
    "projects": "Things I’ve built.",
}


def page_metadata(page, title, data, details):
    # Use the first detail sentence; preserve section copy (including BSc.).
    description = details[page][4].split(". ", 1)[0] if page in details else INTRO[page]
    if not description.endswith("."):
        description += "."
    metadata = {
        "title": f"{title} | Mahi Shah",
        "description": description,
        "url": url_for("show", page=page, _external=True) if page != "home" else url_for("show", _external=True),
    }
    image = data.get("previews", {}).get(page)
    if image:
        # Resolve existing relative preview paths against the current site.
        metadata["image"] = urljoin(metadata["url"], image)
    return metadata


@app.route("/")
@app.route("/<page>")
def show(page="home"):
    data = load_content()
    titles = dict(SECTIONS, home="Home")
    for slug, item in zip(data["slugs"], data["projects"]):
        titles[slug] = item[0].split(",")[0]
    titles.update(zip(data["eslugs"], data["eshort"]))
    details = dict(zip(data["slugs"], data["projects"]))
    details.update(zip(data["eslugs"], data["experience"]))
    if page not in titles:
        abort(404)
    metadata = {
        key: page_metadata(key, title, data, details)
        for key, title in titles.items()
    }
    return render_template(
        "index.html", title=titles[page], data=data, page=page,
        metadata=metadata, meta=metadata[page], intro=INTRO.get(page),
        sections=SECTIONS, details=details,
        project_items=list(zip(data["slugs"], data["projects"])),
        experience_items=list(zip(data["eslugs"], data["experience"])),
        gallery=data["gallery"], videos=data["videos"],
    )


if __name__ == "__main__":
    app.run()
