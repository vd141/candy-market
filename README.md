# Candy market

A text-and-button game about running a candy stall from September to May, with a shared leaderboard.

- `public/index.html`: the whole game. Balance numbers are in `DEF`, `T` and `C` at the top of the script.
- `api/scores.js`: `GET` returns the top 10, `POST` adds a finished year.
- `lib/score.js`: rejects impossible scores and rude nicknames.
- `lib/db.js`: Postgres queries. The `scores` table is created on the first request.

## 1. Push to GitHub

Create an empty repository named `candy-market` at https://github.com/new (no README, license or .gitignore), then run this in this folder:

```bash
git init -b main
git add .
git commit -m "Candy market game with shared leaderboard"
git remote add origin https://github.com/YOUR-USERNAME/candy-market.git
git push -u origin main
```

## 2. Deploy on Vercel

1. Go to https://vercel.com/new and import the repository. Keep the default settings and deploy.
   The game works now, but scores stay in each browser until there is a database.
2. Open https://vercel.com/marketplace/neon, install Neon, pick a plan and connect the database to this project.
   Vercel adds `DATABASE_URL` for you.
3. Redeploy. Running deployments do not pick up new variables.
4. Open `/api/scores` on your site. `{"scores":[]}` means the leaderboard is working.

From then on, every push to `main` deploys.

## Run it locally

```bash
npm install
npx vercel link
npx vercel env pull .env.local
npx vercel dev
```

This uses the database you connected, so test scores appear on the real board unless you connect a separate one for development. `npm test` checks the score rules and needs no database.

## Moderation

Delete a score in Vercel (Storage, your database, Data Editor), or in the Query tab:

```sql
DELETE FROM scores WHERE name = 'the nickname';
```

The player who posted it still sees it in their own browser.

## Limits

- The game runs in the browser, so a determined player can still post a fake but believable score. The server only blocks impossible ones.
- The site accepts at most 60 new scores a minute. Later ones are kept in the player's browser and sent the next time they open the game.
- Only the nickname and score are stored. No accounts, emails or IP addresses go in the database.
