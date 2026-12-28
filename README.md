# Portfolio

Personal portfolio site for **Liaw Kai Fan** — Software Engineer & Project Administrator based in Kuching, Sarawak, Malaysia. Built with plain HTML, CSS, and JavaScript — no build step, no dependencies.

Live site: <https://kaifan00.github.io/portfolio/> (available once GitHub Pages is enabled)

## What's inside

- `index.html` — Hero, About, Experience, Skills, Education and Contact sections
- `styles.css` — responsive styling, light/dark themes, and animations
- `script.js` — theme toggle, mobile menu, scroll reveals, footer year
- `.github/workflows/deploy.yml` — GitHub Pages deployment workflow

Design: cinematic, interactive dark experience inspired by award-winning sites — intro loader, metallic Archivo Black display type, a real-time Three.js chrome torus knot with studio reflections and floating dust (`scene.js`, vendored in `vendor/`), surrounded by a draggable 3D card carousel, ambient particles, custom cursor, magnetic buttons, scroll parallax, count-up stats, and a pinned horizontal experience timeline. Google Fonts load with system fallbacks. If WebGL is unavailable, a CSS chrome orb replaces the 3D scene; `prefers-reduced-motion` renders a static frame, and touch devices use a swipeable timeline.

The content is drawn from `Liaw_Kai_Fan_Resume.pdf`: professional summary, work history at Karuna Sarawak and PETRONAS Digital, skills, education (UNIMAS), certifications and contact details.

## Customize it

- **Name / bio / sections** — edit `index.html`
- **Skills** — update the `.tags` lists in the Skills section
- **Contact** — email, LinkedIn, phone and GitHub links are in the Contact section
- **Colors** — change the CSS variables at the top of `styles.css` (`--accent`, `--accent-2`, etc.)

## Run locally

Open `index.html` in a browser, or serve the folder:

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
