# Signal — Support Ticket Clusterer

An AI-powered tool that clusters raw, messy customer support tickets into
themes, ranks them by priority, and suggests what to fix first. Built with
Claude.

## How it's structured

- `index.html` — the frontend (the actual tool UI). Calls `/api/analyze`.
- `api/analyze.js` — a Vercel serverless function that holds your Anthropic
  API key securely and does the actual AI call server-side. Your key is
  never exposed to the browser.

## One-time setup

### 1. Get an Anthropic API key
Go to https://console.anthropic.com, sign in (or create an account), and
generate an API key under **API Keys**. Copy it somewhere safe — you'll
need it in step 5.

### 2. Create a GitHub repository
- Go to https://github.com/new
- Name it something like `signal-ticket-clusterer`
- Keep it public or private, your choice
- Don't initialize with a README (we already have one)

### 3. Push this project to GitHub
Open a terminal in this project folder and run:

```bash
git init
git add .
git commit -m "Initial commit: Signal ticket clusterer"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/signal-ticket-clusterer.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your actual GitHub username, and the repo name
if you named it differently.

### 4. Import into Vercel
- Go to https://vercel.com and sign in (you can sign in directly with your
  GitHub account, which is the easiest path)
- Click **Add New → Project**
- Select the `signal-ticket-clusterer` repo you just pushed
- Vercel will auto-detect it as a static project with a serverless
  function — you don't need to change any build settings
- Don't click Deploy yet — first go to **Environment Variables**

### 5. Add your API key as an environment variable
Still in the Vercel import screen (or afterward in **Project Settings →
Environment Variables**):
- Name: `ANTHROPIC_API_KEY`
- Value: the key you copied in step 1
- Apply to: Production, Preview, and Development (select all)

This keeps your key out of your code and out of GitHub entirely — it lives
only in Vercel's servers.

### 6. Deploy
Click **Deploy**. Vercel will build and give you a live URL like
`signal-ticket-clusterer.vercel.app` within a minute or two.

## Testing it

Open your deployed URL, click "Load sample tickets," then "Cluster
tickets." If you see an error mentioning `ANTHROPIC_API_KEY`, double-check
step 5 — that's almost always a missing or mistyped environment variable.

## Making changes later

Any time you push a new commit to the `main` branch on GitHub, Vercel
automatically redeploys. No manual redeploy step needed.
