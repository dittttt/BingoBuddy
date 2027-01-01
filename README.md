# BingoBuddy

BingoBuddy is a static, phone-friendly bingo card caller and tracker. Calls, cards, settings, and history are saved in the browser that is using the app. Camera scanning runs in that device's browser.

## Run locally

Requires Node.js; the app has no package dependencies.

```powershell
node serve-bingo.cjs
```

Open `http://localhost:4173`. Camera access in a phone browser requires a secure HTTPS address.

## Deploy to Vercel

The `vercel-static/` folder is the static deployment output. To regenerate it from the source files, run:

```powershell
node prepare-vercel.cjs
```

Set the Vercel project's Root Directory to `vercel-static` when importing this repository. No application server or database is required.

## Main files

- `Bingo.html` — app source
- `layouts-v181.js` — visual layout previews
- `bingo-worker.js` — local card-recognition worker
- `prepare-vercel.cjs` — prepares the static Vercel output
- `serve-bingo.cjs` — dependency-free local preview server
- `vercel-static/` — generated files served by Vercel

The repository does not include a license file.
