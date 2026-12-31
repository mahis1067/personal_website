# Mahi Shah portfolio

## Run locally
From the repository root:

    cd portfolio_flask
    python -m venv .venv
    source .venv/bin/activate      # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    python app.py

Open http://127.0.0.1:5000

Debug mode is off by default. For local development only, use
`python -m flask --app app run --debug` instead of `python app.py`.
The built-in Flask server is for local development, not production hosting.

## Host on Vercel (suggested option)

This repository includes a Flask preset in `vercel.json`. Vercel imports the
top-level `app` object from `app.py` as a WSGI application; it does not start
the development server. Flask serves the page routes and `/static/` assets,
including the resume PDF, CSS, JavaScript and images. No build step, generated
output directory, environment variables or secrets are required.

To deploy it yourself after this change is merged:

1. Sign in to [Vercel](https://vercel.com/new) with GitHub and import
   `mahis1067/personal_website`. Grant access to this repository if prompted.
2. Set **Root Directory** to **`portfolio_flask`** (not the repository root).
   The configuration, requirements, content, templates and assets all live there.
3. Confirm the **Framework Preset** is **Flask**. Leave Build Command, Install
   Command and Output Directory at their defaults; Vercel installs
   `requirements.txt` and detects `app.py`. Do not set a `python app.py` start
   command or enable `FLASK_DEBUG`.
4. Select **Deploy**. This publishes the selected branch; importing `main`
   normally creates a production deployment. For a preview first, deploy a
   non-production branch. Check the build logs if installation or import fails.
5. Open the generated deployment URL. Navigate from Home to a project and an
   experience, then refresh each deep link. Open Resume and confirm that the
   PDF loads. Check `/static/css/style.css` and `/static/js/site.js` directly.
   An unknown page should return 404.
6. Confirm the Production Branch is `main` before relying on automatic deploys:
   future pushes to that branch will redeploy production. Other branches get
   previews. If you started with a preview, use Vercel's production deployment
   controls when satisfied. A custom domain is optional and can be added later
   under Project Settings.

No deployment has been made by adding this configuration. Vercel is optional;
any WSGI host can import `app:app` with its working directory set to
`portfolio_flask`. See the [official Flask hosting guide](https://vercel.com/docs/frameworks/backend/flask).

## Hosting checks

From `portfolio_flask`, with the dependencies installed:

    python -m unittest discover -s tests -p 'test_hosting.py' -v

These checks exercise the WSGI app without starting the debug server, from a
different working directory. They cover all content routes, static assets,
missing URLs, the Vercel preset and debug defaults. They do not deploy to Vercel.

## Edit
- `content.json`: project and experience text. Each entry is [title, date, tags, metric, description, document placeholders, links].
- `content.json` also holds the Beyond code cards (`gallery`), the video on each page (`videos`) and captioned photos (`albums`).
- Carousel photos: put JPG, PNG or WebP files in `static/images/photos/<name>/`. They appear in file-name order.
  `<name>` is `painting-nails`, `badminton`, `baking`, or any page address such as `growth-tree` or `cssa`
  (capitals and underscores are fine). To describe a photo, add it to `albums`.
  iPhone HEIC files do not show in browsers, so convert them first. Shrink large photos and remove their location data.
- `static/js/site.js`: layout, Home, About and Resume text.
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
