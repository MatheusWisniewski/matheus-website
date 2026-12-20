# matheus-website

Personal website of **Matheus Wisniewski**, Software Engineer @ Google DeepMind.

A static, dependency-free site (HTML + CSS + vanilla JS) featuring:

- A **Three.js "neural core"** hero orbiting the portrait on capable desktops, with an automatic lightweight 2D canvas fallback for mobile, low-memory, or non-WebGL browsers.
- Experience timeline (anchoring the current Google DeepMind role), folded Education & Honors, and Languages section with a pauseable multilingual greeting.
- Interactive **Eval Hill-Climber** lab (`#lab`): 3 live vanilla-DOM micro-apps (*London Rain Timer*, *7-Language Flashcard*, *Espresso Ratio*) evolving across `v0 → v1 → v2` alongside an illustrative LLM-as-a-judge rubric and human calibration toggle, synced to URL history.
- `EN / PT-BR` language switch (`?lang=pt|en` URL support, `localStorage` persistence, and automatic Portuguese selection for `pt*` browser languages or Brazilian timezones, defaulting to English).
- Responsive layout, keyboard navigation, skip link, and `prefers-reduced-motion` support.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

(ES modules need to be served over HTTP, so opening `index.html` directly from disk won't load the 3D scene.)

## Deploy

Hosted with GitHub Pages from the `main` branch root.

## Credits

- [Three.js](https://threejs.org) r170 (MIT), vendored in `vendor/`.
- Logos are trademarks of their respective owners.
