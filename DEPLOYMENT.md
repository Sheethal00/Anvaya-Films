# Deploying to Vercel

This gets you a live, auto-updating URL you can share with your friend. Every
time you push a change to GitHub, Vercel rebuilds and updates the same link —
no redeploy steps needed after the first setup.

## 1. This repo is already on GitHub

It's pushed to `github.com/Sheethal00/Anvaya-Films`, tracked as `origin`.
Future changes just need `git push` (see step 3 below).

## 2. Connect Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with your GitHub account.
2. Click **Add New... → Project**.
3. Select your `anvaya-films` (or whatever you named it) repo from the list.
4. Vercel auto-detects this as a Vite project. Leave the defaults:
   - **Build command:** `npm run build` (auto-filled)
   - **Output directory:** `dist` (auto-filled)
   - **Install command:** `npm install` (auto-filled)
5. Click **Deploy**.

After a minute or two you'll get a live URL like:

```
https://anvaya-films.vercel.app
```

Send that link to your friend.

## 3. Shipping new features

From then on, your workflow is just:

```bash
git add -A
git commit -m "describe what changed"
git push
```

Vercel picks up the push automatically, rebuilds, and updates the live URL —
your friend just needs to refresh the page.

## Notes

- Free tier is plenty for a project like this (no traffic limits that matter
  at this stage).
- Vercel also gives you a unique **preview URL** for every branch/PR if you
  ever want to show a work-in-progress without touching the main live link.
- If you ever want a custom domain (e.g. `anvayafilms.com`) instead of the
  `.vercel.app` one, that's a free add-on in the Vercel project settings —
  just point your domain's DNS at Vercel.
