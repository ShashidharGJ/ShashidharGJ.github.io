# Shashidhar G J · Portfolio

Personal portfolio site. Plain HTML, CSS and JavaScript with no build step, no dependencies
and no framework. Hosted free on GitHub Pages.

**Live:** https://shashidhargj.github.io

---

## Structure

```
.
├── index.html                  Page copy: hero, how I work, contact, top strip, meta tags
├── css/style.css               Single stylesheet, light theme by default plus a dark theme
├── js/main.js                  Renders the JSON, draws project cover art, drawer, theme, nav
├── data/
│   ├── resume.json             ← Experience, skills, education, certifications
│   ├── projects.json           ← Project cards and project panels
│   └── projects.example.json   Reference showing every project field
├── assets/
│   ├── Shashidhar_GJ_Resume.pdf   Résumé behind every download button
│   ├── og.png                  1200 × 630 link preview image
│   ├── favicon.svg
│   └── fonts/                  Overused Grotesk, IBM Plex Mono, Departure Mono (SIL OFL, licences included)
├── .nojekyll                   Stops GitHub Pages running Jekyll on the folder
└── .gitignore
```

---

## When the résumé changes

1. Replace `assets/Shashidhar_GJ_Resume.pdf` (keep the file name so the buttons keep working).
2. Update `data/resume.json`: jobs, role titles, dates, bullet points, skills and education.
   Numbers in experience bullets (207, ~12M, 0.96, 10+) are bolded automatically.
   Each role can list `projects` (project ids) to show "Built in this role" links, and an optional
   `short` title for the progression line under the company name (defaults to the text before the comma).
   Each skill group can set an optional `icon` (`spark`, `cloud`, `curve`, `db`) and `color`
   (any card palette name, see below) for its cell in the Stack grid.
3. Update or add a project in `data/projects.json` if the new résumé has one.
4. Check the hand-written copy in `index.html` still matches: the hero line, the "Now" pill,
   the top strip, the floating hero cards, the "How I work" steps and the stats row.

---

## Project fields

Open `data/projects.json` and add one object to the array. Only `id` and `title` are
required. See `data/projects.example.json` for a full entry.

| Field | Notes |
|---|---|
| `id` | Short unique slug. Used in links: `#project-<id>` opens that project |
| `title` | Card and panel heading |
| `tagline` | One sentence at the top of the project panel |
| `org`, `period` | Shown in the card meta line. `Brainlabs Digital` is shortened to `Brainlabs` on cards |
| `group` | `work` (the "At Brainlabs" view, large cards) or `personal` (the "Open source" view, compact repo cards). `shashidhargj.github.io/#open-source` opens the site on the open-source view |
| `theme` | Open-source projects only: `agents`, `rag`, `guardrails`, `evals`, `data` or `fine-tuning`. Drives the theme chips; a chip only appears when a project uses it |
| `status` | `live` (In production), `shipped` or `building` |
| `color` | Card palette: `sage`, `sky`, `lilac`, `butter`, `graphite`, `terminal`, `rose`, `peach`, `teal` |
| `cover` | Cover art: `checks`, `fanin`, `retrieval`, `tiles`, `tree`, `sql`, `posterior`, `chat`, `causal`, or `repo` (draws the repo name; use it for open-source projects, since the others carry fixed titles) |
| `highlights` | Three short `+` lines on the card |
| `metrics` | `{ "value", "label", "short" }`. The first two go in the card chip (using `short` if given); all of them show in the panel |
| `details` | Full sentences for the "How it works" list in the panel |
| `stack` | Tool chips in the panel |
| `repo`, `demo` | Optional links in the panel. Leave out for proprietary work |
| `featured` | `true` sorts the card first |

Cover art is drawn in `js/main.js` (the `covers` object). Each design is seeded by the
project id, so it looks the same on every visit. To add a new design, add a function there.

---

## Running it locally

The JSON files are loaded with `fetch`, which browsers block on `file://` URLs.
Serve the folder over HTTP instead of double-clicking `index.html`:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000

---

## Design notes

- Light theme is the default. The toggle saves the choice in `localStorage`.
- Type: Overused Grotesk for text, IBM Plex Mono for labels, Departure Mono for the pixel accent words.
- Motion respects `prefers-reduced-motion`: typing, floating cards, marquee and reveals all switch off.
- Tool logos come from [Simple Icons](https://simpleicons.org) (CC0), inlined as an SVG sprite in `index.html`.

---

## Deployment

GitHub Pages serves the `main` branch root directory. Any push to `main` republishes the
site in about a minute. Settings live under **Settings → Pages** in the repository.

GitHub Pages tells browsers to cache files for 10 minutes. When you change `css/style.css`
or `js/main.js`, change the `?v=` date on their two links in `index.html` as well. Otherwise
a browser can load the new HTML with the old CSS or JS and break the page until its cache
expires.
