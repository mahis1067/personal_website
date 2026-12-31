import json
from pathlib import Path

from flask import Flask, abort, render_template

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


@app.route("/")
@app.route("/<page>")
def show(page="home"):
    data = load_content()
    titles = dict(SECTIONS, home="Home")
    for slug, item in zip(data["slugs"], data["projects"]):
        titles[slug] = item[0].split(",")[0]
    titles.update(zip(data["eslugs"], data["eshort"]))
    if page not in titles:
        abort(404)
    return render_template("index.html", title=titles[page], data=data)


if __name__ == "__main__":
    app.run(debug=True)
