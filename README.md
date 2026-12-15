# Portfolio

A clean, responsive personal portfolio website built with plain HTML, CSS, and JavaScript — no build step, no dependencies.

Live site: <https://kaifan00.github.io/portfolio/> (available once GitHub Pages is enabled)

## What's inside

- `index.html` — semantic markup with Hero/About, Skills, and Contact sections
- `styles.css` — responsive styling, light/dark themes, and animations
- `script.js` — theme toggle, mobile menu, scroll reveals, footer year
- `.github/workflows/deploy.yml` — GitHub Pages deployment workflow

## Customize it

1. **Name and bio** — edit the text in `index.html` (`Kai Fan` appears in the brand, hero, and footer).
2. **Skills** — update the `.tags` lists in the Skills section.
3. **Contact** — replace `hello@example.com` with your email and add your LinkedIn URL (currently `#`).
4. **Colors** — change the CSS variables at the top of `styles.css` (`--accent`, `--accent-2`, etc.).

## Run locally

Just open `index.html` in a browser, or serve the folder:

```bash
# Python 3
python -m http.server 8000
```

Then visit <http://localhost:8000>.

## Deploy to GitHub Pages

1. In this repo, go to **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Push to `main` (or re-run the workflow). The site will be published to
   `https://<username>.github.io/portfolio/`.

The included workflow deploys automatically on every push to `main`.
