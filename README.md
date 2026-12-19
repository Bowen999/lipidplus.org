# lipidplus.org

Minimalist landing page for **LIPID+** (`lipidplus.org`), hosted on GitHub Pages.

## Docs

The pages under `docs/` are generated from `docs-src/pages/*.md`. Edit the Markdown, then build:

```bash
python3 docs-src/build.py
```

Build and preview on http://127.0.0.1:8000/docs/overview:

```bash
python3 docs-src/build.py serve
```

- Sidebar groups and order: `docs-src/nav.json`
- Page shell and styles: `docs-src/template.html`, `docs-src/assets/`
- Needs the `markdown` package (`pip install markdown`)
- Commit both `docs-src/` and `docs/`: GitHub Pages serves `docs/` as it is
