import json
from pathlib import Path
from urllib.parse import urljoin

from flask import Flask, abort, render_template, url_for

from youtube_preview import youtube

app = Flask(__name__)
app.register_blueprint(youtube)
CONTENT = Path(__file__).parent / "content.json"
SECTIONS = {
    "about": "About me",
    "gallery": "Beyond code",
    "resume": "Resume",
    "experience": "Experience",
    "projects": "Projects",
}


def load_content():
    return json.loads(CONTENT.read_text(encoding="utf-8"))


# Keep this copy aligned with the existing text in static/js/site.js.
INTRO = {
    "home": "Computer Science student at U of T seeking a software engineering internship.",
    "about": "Computer Science Specialist at U of T (2025 to 2029), from Brampton. Dean’s List 2026. Off the keyboard, I play badminton and paint.",
    "gallery": "The pieces that don’t fit on a resume.",
    "resume": "BSc. Computer Science Specialist, University of Toronto, 2025 to 2029. CGPA 3.78/4.0",
    "experience": "Where I’ve contributed.",
    "projects": "Things I’ve built.",
}
GALLERY = [
    ("Badminton", "I don’t have powerful smashes or great height, so I read the game. In a grade 11 ROPSSAA qualifier, we moved back for deep serves, targeted a weak backhand and used cross-net shots. I reached the quarter-finals in junior girls’ doubles and the finals in senior mixed doubles, then coached a junior team of 30+.", []),
    ("Painting and Nails", "I like working with colour and detail. I have painted with acrylics, including a Saraswati paint-by-number, and I enjoy nail art as another small canvas.", [("Art page", "https://www.instagram.com/abi_artszz/")]),
    ("Baking and YouTube", "My channel mixes baking, painting and vlogs. It is a creative space, and a way to practise shaping my thoughts in front of a camera.", [("My channel", "https://www.youtube.com/@mahi.s1067")]),
]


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
        gallery=GALLERY,
    )


if __name__ == "__main__":
    app.run()
