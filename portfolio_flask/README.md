# Mahi Shah portfolio

## Run locally
    python -m venv .venv
    source .venv/bin/activate      # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    python app.py

Open http://127.0.0.1:5000

## Edit
- `content.json`: project and experience text. Each entry is [title, date, tags, metric, description, document placeholders, links].
- `static/js/site.js`: layout, Home, About, Beyond code and Resume text.
- `static/css/style.css`: styling.
- Preview images: put files in `static/images/`, then set in `content.json`, e.g. `"previews": {"curensee": "/static/images/curensee.png"}`.

## Tests

From `portfolio_flask`, with the virtual environment activated:

```sh
pip install -r requirements-dev.txt
python -m playwright install --with-deps chromium
node --check static/js/site.js
python -m pytest -v
```

The suite checks all 19 current pages with Flask's test client and renders every
page in Chromium at desktop and mobile sizes. The page inventory comes from
`app.py` and `content.json`, so new project/experience slugs are included
automatically. Browser checks verify rendered content and catch JavaScript errors;
they do not depend on placeholder text or document metadata. There are also
unknown-page 404 checks and a client-side navigation/back check.

GitHub Actions runs the same checks on every push and pull request. The
`test-results` artifact contains JUnit results plus screenshots and Playwright
traces for failing browser tests. Open a downloaded trace with
`playwright show-trace path/to/trace.zip`.

These are local smoke tests, not checks of external links, remote previews,
deployment configuration, or video playback.
