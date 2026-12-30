# Portfolio

Personal portfolio site for **Liaw Kai Fan** — Software Engineer based in Kuching, Sarawak, Malaysia. Built with plain HTML, CSS, and JavaScript — no build step, no external runtime dependencies.

Live site: <https://kaifan00.github.io/portfolio/>

## What's inside

- `index.html` — Hero, About, Toolkit and Contact sections
- `styles.css` — responsive styling and animations
- `script.js` — interactions, single animation loop, navigation, reveals
- `scene.js` + `vendor/` — Three.js r187 (vendored locally) for the WebGL hero
- `.github/workflows/deploy.yml` — GitHub Pages deployment workflow

The site is a showcase, not a CV — work history, education, certifications and languages live on the resume instead.

## Design & interactions

- **Hero** — intro loader, metallic type, real-time Three.js chrome torus knot with studio reflections and dust, draggable 3D card carousel, scroll parallax
- **About** — short intro with a scroll-lit statement
- **Toolkit** — interactive category list + tool spotlight, plus a tech marquee
- **Contact** — one-click copy email, cursor-glow links, live Kuching clock
- **Global** — numbered top nav, right-hand section rail, scroll progress, custom cursor, magnetic buttons

Google Fonts load with system fallbacks. If WebGL is unavailable, a CSS chrome orb replaces the 3D scene. `prefers-reduced-motion` disables motion effects. The hero's WebGL and particle loops pause automatically when scrolled out of view or when the tab is hidden.

## Customize it

- **Name / bio / sections** — edit `index.html`
- **Skills** — update the `.spotlight-panel` chip lists in the Toolkit section
- **Contact** — email, LinkedIn and GitHub links are in the Contact section
- **Colors** — change the CSS variables at the top of `styles.css` (`--accent`, `--chrome`, etc.)

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
# Python 3
python -m http.server 8000
```

Then visit <http://localhost:8000>.

## Deploy to GitHub Pages

Push to `main` — `.github/workflows/deploy.yml` publishes automatically. Pages source must be set to **GitHub Actions** in Settings → Pages.
