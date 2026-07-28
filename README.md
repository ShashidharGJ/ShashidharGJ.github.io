# Shashidhar G J — Portfolio

Personal portfolio site. Plain HTML, CSS and JavaScript with no build step, no dependencies
and no framework. Hosted free on GitHub Pages.

**Live:** https://shashidharjgowda.github.io

---

## Structure

```
.
├── index.html                  All page content (hero, about, skills, experience, education)
├── css/style.css               Single stylesheet, dark + light theme via CSS variables
├── js/main.js                  Theme toggle, mobile nav, scroll spy, project rendering
├── data/
│   ├── projects.json           ← Add your projects here
│   └── projects.example.json   Reference showing every available field
├── assets/
│   ├── favicon.svg
│   ├── Shashidhar_GJ_Resume.pdf   ← Drop your résumé here for the download buttons
│   └── img/                    Project screenshots
├── .nojekyll                   Stops GitHub Pages running Jekyll on the folder
└── .gitignore
```

---

## Adding a project

Open `data/projects.json` and add one object to the array. Only `title` and `description`
are required, everything else is optional and the card adapts to what is present.

```json
[
  {
    "title": "Agentic SEO Analyser",
    "description": "Multi-agent LangChain pipeline that audits a site and drafts optimisation actions.",
    "tech": ["Python", "LangChain", "FastAPI", "BigQuery"],
    "org": "Personal project",
    "period": "2026",
    "image": "assets/img/seo-analyser.png",
    "repo": "https://github.com/ShashidharJGowda/agentic-seo",
    "demo": "https://agentic-seo.example.com",
    "featured": true
  }
]
```

| Field | Required | Notes |
|---|---|---|
| `title` | yes | Card heading |
| `description` | yes | One or two sentences |
| `tech` | no | Array of strings, rendered as tags |
| `org` | no | Where it was built, shown in a small meta line |
| `period` | no | Dates, shown next to `org` |
| `image` | no | Path to a screenshot in `assets/img/`. 16:9 crops look best. Cards without one get an accent bar |
| `repo` | no | Adds a "Code" link |
| `demo` | no | Adds a "Live demo" link |
| `featured` | no | `true` sorts the card first and adds a highlighted border |

Work projects that are proprietary simply omit `repo` and `demo`, and the card renders
without any links.

Projects marked `featured` are shown first. Everything else keeps the order in the file.
While the array is empty, the section shows a tidy "coming soon" state rather than a gap.

Then publish:

```bash
git add data/projects.json assets/img/
git commit -m "Add project: Agentic SEO Analyser"
git push
```

The site rebuilds automatically in about one minute.

---

## Running it locally

`data/projects.json` is loaded with `fetch`, which browsers block on `file://` URLs.
Serve the folder over HTTP instead of double-clicking `index.html`:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000

---

## Editing content

| What | Where |
|---|---|
| Name, role, pitch, contact links | `index.html`, `<section class="hero">` |
| About paragraphs and stat tiles | `index.html`, `#about` |
| Skill groups and tags | `index.html`, `#skills` |
| Jobs and bullet points | `index.html`, `#experience` timeline |
| Degree and certifications | `index.html`, `#education` |
| Accent colour | `css/style.css`, `--accent` in `:root` |

---

## Deployment

GitHub Pages serves the `main` branch root directory. Any push to `main` republishes the
site. Settings live under **Settings → Pages** in the repository.
