# CLAUDE.md — Anvaya Films Wedding Photography Site

This file gives Claude Code the context it needs to work in this repo. Keep it
up to date as the project evolves.

## Project overview

A one-page wedding photography studio site for Anvaya Films (Bangalore).
"Garden Romance" theme: sage green, gold, and ivory palette; Fraunces
(serif display) + Jost (sans body) + Parisienne (script accent). Signature
visual element is the portfolio section, styled as a "contact sheet" — a
film-strip motif with sprocket-hole borders and numbered frames, nodding to
analog wedding photography.

Current state: branding (name, contact info) is real; portfolio photos,
about copy, and pricing are still placeholder — all clearly marked in
`src/App.jsx`.

## Tech stack

- React 18
- Vite 5 (build tool + dev server)
- Tailwind CSS 3 (utility classes, arbitrary hex values for the custom palette)
- lucide-react (icons)
- No backend — the contact form is client-side only (local state, no submit
  endpoint yet)

## Repo structure

```
anvaya-films/
├── CLAUDE.md               # this file
├── README.md               # human-facing setup + customization guide
├── .gitignore
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── index.html              # Vite entry HTML, sets <title> and meta description
└── src/
    ├── main.jsx              # React root, mounts <App /> into #root
    ├── index.css             # Tailwind directives + smooth-scroll base styles
    ├── theme.js              # shared COLORS, fontStyles, injectThemeFonts()
    ├── App.jsx                # Top-level router (site vs quote view) +
    │                          # MarketingSite component: nav, hero, portfolio,
    │                          # about, pricing, contact, footer
    └── QuotationBuilder.jsx  # Internal quotation tool: client/event/service
                               # form + live branded preview + print export
```

There is currently no `src/components/` split for the marketing site — the
`MarketingSite` function in `App.jsx` contains nav/hero/portfolio/about/
pricing/contact/footer as one component with helper subcomponents
(`SprocketRow`, `useReducedMotion`) defined inline above it. If it grows
unwieldy, splitting into `src/components/{Nav,Hero,Portfolio,About,Pricing,Contact,Footer}.jsx`
is a reasonable refactor — keep `MarketingSite` as the composition root.
`QuotationBuilder.jsx` is already a separate file/concern.

## Commands

```bash
npm install       # install dependencies
npm run dev       # start local dev server (Vite, hot reload)
npm run build     # production build to dist/
npm run preview   # preview the production build locally
```

## Design tokens

Defined as a `COLORS` object at the top of `src/App.jsx`. Change the site's
palette by editing these values only — don't hardcode new hex values
elsewhere.

| Token       | Hex       | Use                                          |
|-------------|-----------|-----------------------------------------------|
| `ivory`     | `#F6F5EF` | Page background                              |
| `blush`     | `#DCE5D4` | Hero gradient, soft accents (soft sage-green) |
| `champagne` | `#D8B978` | CTAs, borders, highlighted package (gold)     |
| `sage`      | `#8FA37E` | Secondary accent, checkmarks (mid green)      |
| `ink`       | `#384030` | Primary text, dark sections/footer bg (deep green) |
| `rose`      | `#7C8F6F` | Script accents, form error text (muted green) |

Fonts are loaded from Google Fonts via a `useEffect` in `App.jsx` (no
`<link>` in `index.html`) — search `willow-light-fonts` if you need to
change or add a font.

## Customization checklist

All placeholders are marked with comments in `src/App.jsx` — search for
these exact strings:

- `STUDIO NAME` / `TAGLINE` — hero headline and script tagline
- `PLACEHOLDER` — each portfolio gradient `<div>`; replace with
  `<img src="..." className="w-full h-full object-cover" />`
- `ABOUT TEXT` / `ABOUT PORTRAIT` — bio copy and portrait image
- `packages` array — pricing tiers, features, prices
- `CONTACT INFO` — email, phone, location, Instagram handle

## Conventions

- Single-file component, Tailwind utility classes only (no CSS modules, no
  styled-components). Use arbitrary value syntax (`bg-[#C9A876]`) for
  palette colors not in Tailwind's default set.
- No HTML `<form>` tags — inputs and submit are handled with
  controlled `useState` + a `<button onClick>`.
- Respect `prefers-reduced-motion` for any new animation (see
  `useReducedMotion` hook).
- Keep copy in the site's voice: warm, plain, specific — avoid generic
  wedding-site clichés beyond what's already placeholder text.

## Suggested next steps for Claude Code

1. Swap in the real studio name, tagline, and copy throughout.
2. Replace portfolio gradient placeholders with real photos (optimize/
   compress before adding; consider `loading="lazy"` on `<img>` tags).
3. Wire the contact form to a real submission endpoint (e.g. Formspree,
   Resend, or a serverless function) — it currently only updates local
   state.
4. Add real pricing and package details.
5. Consider adding an `og:image` / social preview meta tags to
   `index.html` once real photography is in place.
6. Quotation Builder follow-ups (see `src/QuotationBuilder.jsx`):
   - Persist quotations (currently everything resets on refresh — no
     backend/storage yet).
   - Auto-increment `quoteNumber` from a real counter instead of random.
   - Add a proper PDF export (e.g. via a library) instead of relying on
     the browser print dialog.
   - Wire up the rest of the earlier requirements list: cameraman
     assignment/notifications, event reminders, deliverables tracking,
     and the accounts (expenses/P&L) section — these aren't built yet.
