# Json Simplifier

A tiny, fast JSON beautifier. Paste messy JSON, format it, copy it. No accounts, no backend, no build step.

## Local preview

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

Then visit the URL shown in the terminal (usually `http://localhost:3000`).

## Push to GitHub

From this project folder:

```bash
git init
git add index.html styles.css app.js README.md .gitignore
git commit -m "Add Json Simplifier"
gh repo create json-simplifier --public --source=. --remote=origin --push
```

Or create an empty repo on GitHub, then:

```bash
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git branch -M main
git push -u origin main
```

## Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub.
2. Click **Add New… → Project**.
3. Import the repo you just pushed.
4. Leave Framework Preset as **Other** (static files).
5. Click **Deploy**.

Your site will be live at a `*.vercel.app` URL. Later deploys happen automatically on every push to `main`.

### CLI option

```bash
npm i -g vercel
vercel
```

Follow the prompts and link the project to your GitHub repo when asked.
