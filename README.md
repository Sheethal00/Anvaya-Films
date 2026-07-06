# Anvaya Films — Wedding Photography Site

A romantic, film-inspired one-page site built with React, Vite, and Tailwind CSS,
using a "Garden Romance" palette (sage green, gold, ivory). The portfolio
section uses a "contact sheet" film-strip motif as its signature visual
element.

## Getting started

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually http://localhost:5173).

To build for production:

```bash
npm run build
npm run preview
```

## Features

- One-page marketing site (portfolio, about, packages, contact)
- **Quotation Builder** — click "Get a Quote" in the nav to open an internal
  tool for building branded quotations: add one or more events, pick services
  per event from an editable master price list, and get a live preview
  styled to match Anvaya's quotation format. Use the Print button to export
  as PDF via the browser's print dialog. See `src/QuotationBuilder.jsx` for
  customization notes (default services/prices, payment details, terms).

## Customizing

Open `src/App.jsx` — every placeholder is marked with a comment:

- **Studio name / tagline** — search `STUDIO NAME` and `TAGLINE`
- **Portfolio images** — each gradient `<div>` in `portfolioItems` is marked
  `PLACEHOLDER`; swap it for a real `<img src="..." className="w-full h-full object-cover" />`
- **About text / portrait** — search `ABOUT TEXT` and `ABOUT PORTRAIT`
- **Pricing** — edit the `packages` array (prices, inclusions)
- **Contact details** — search `CONTACT INFO`

## Pushing to GitHub

This repo is already initialized with an initial commit. To push it to your
own GitHub account:

```bash
# create a new empty repo on github.com first (no README/license), then:
git remote add origin https://github.com/<your-username>/<repo-name>.git
git branch -M main
git push -u origin main
```

## Stack

- React 18
- Vite 5
- Tailwind CSS 3
- lucide-react (icons)
