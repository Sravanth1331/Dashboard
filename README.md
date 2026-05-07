# LetQuickly.AI — Growth Dashboard

Interactive growth & financial planning dashboard for LetQuickly.AI.

## Features

- **Plan & projection tab** — Editable inputs (price, customers, units, churn, CAC) drive a live 12-month financial model with milestones, sensitivity matrix, and concrete action plan that scales by target tier ($100K → $10M).
- **Reality vs Plan tab** — Enter real month-end actuals (customers, units, revenue). Auto-computes variance, draws plan-vs-actual chart, and surfaces auto-generated insights flagging where you're behind/ahead.
- **Tweaks panel** — Toggle in-page controls for quick what-ifs.
- **Persistent** — Actuals saved to your browser's localStorage.

## Deploy to GitHub Pages

1. Create a new GitHub repo (e.g. `letquickly-dashboard`).
2. Upload all files from this folder to the repo (drag & drop in the GitHub web UI works).
3. Go to **Settings → Pages**.
4. Under **Source**, choose **Deploy from a branch**.
5. Branch: `main`, folder: `/ (root)`. Save.
6. Wait ~1 minute. Your dashboard will be live at:
   `https://<your-username>.github.io/<repo-name>/`

That's it — no build step, no dependencies to install. It's a static site that loads React + Babel from a CDN.

## Local preview

Just open `index.html` in any modern browser. Or run a tiny static server:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Files

- `index.html` — entry point
- `styles.css` — all styling
- `model.js` — growth-model math
- `app.jsx` — main React app
- `chart.jsx` — revenue trajectory chart
- `actuals.jsx` — Reality vs Plan tab
- `widgets.jsx` — KPIs, monthly table, sensitivity matrix
- `playbook.js` — action-plan content per target tier
- `tweaks-panel.jsx` — tweaks UI components
