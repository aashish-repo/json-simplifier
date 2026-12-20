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

## Get indexed on Google (after Vercel)

Vercel hosts the site (HTTPS + CDN). It does **not** submit your site to Google. You still need to do this:

1. Deploy on Vercel and copy your live URL (example: `https://json-simplifier.vercel.app`).
2. If your URL is different, update these files to match it, then push again:
   - `index.html` → `canonical`, Open Graph `og:url`, and JSON-LD `url`
   - `robots.txt` → `Sitemap:` line
   - `sitemap.xml` → `<loc>` URL
3. Go to [Google Search Console](https://search.google.com/search-console).
4. Add a **URL prefix** property with your Vercel URL.
5. Verify (HTML tag or DNS — URL prefix HTML file/meta is fine).
6. Submit `https://YOUR-DOMAIN/sitemap.xml` under **Sitemaps**.
7. Use **URL Inspection → Request indexing** on the homepage.

### SEO reality check

Keywords like “json beautifier” / “json formatter” are very competitive. On-page SEO helps Google *understand* the page; ranking near the top usually also needs time, backlinks, and people actually using/sharing the tool. A custom domain (e.g. `jsonsimplifier.com`) is nicer for branding later, but not required to get indexed.
