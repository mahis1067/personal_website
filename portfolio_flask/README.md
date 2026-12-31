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
