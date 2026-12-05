# Librairie de Noël

A Christmas countdown (5–25 December 2026): a Parisian bookshop at night where one new
object appears every evening. Plain HTML + CSS + vanilla JS, no build step.

## Run locally

```bash
cd ~/Desktop/librairie-de-noel
python3 -m http.server 8000
```

Open http://localhost:8000. (Opening `index.html` directly works too, but the snow mask
needs a server: browsers block CSS masks on `file://`.)

## Preview a day

Add `?day=N` (1–21), e.g. http://localhost:8000/?day=12. A small "Preview" tag shows.

## Add or change a day

Edit its entry in `DAYS` in `script.js`. Object positions live in `LAYERS` (copied from
`assets/layers.json`).

## Deploy

Push to GitHub, then on Netlify: Add new site → Import from Git → pick the repo.
Build command: empty. Publish directory: `.`
