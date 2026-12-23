# My Game Backlog — Top Tier Focus

A privacy-friendly game backlog designed to help you spend your time on the best games, not an endless catalogue.

## Top-tier system

- The default view shows **S-tier and A-tier** games only.
- S = masterpiece; A = excellent; B = good; C = low priority; Unranked = not rated.
- A starter set of acclaimed games is pre-rated S-tier. These are editable; the tier list is a personal starting point, not an objective review score.
- Switch to **All tiers** whenever you want to rate more games.
- Each game has independent tier and progress controls.

## Bulk editing

1. Filter/search the games you want to change.
2. Click **Select visible** or tick individual game cards.
3. Choose a tier and/or progress status in the bulk toolbar.
4. Click **Apply to selected**. Both changes can be applied together.
5. Use **Clear selection** to reset your selection.

Bulk editing works on the selected games, including selections retained while changing filters.

## Progress states

- Unplayed
- Played
- Completed
- Dropped

## Other features

- Compare a curated starter catalogue with your Steam play history.
- Search, filter, sort, and view Steam cover art when available.
- Import/export tier ratings and progress as a JSON backup.
- Static site: no backend, account, or API key required.
- Steam sync reads public profile data when Steam permits browser access.

## Run locally

Open `index.html` in a modern browser, or serve this directory with any static file server.

## Publish with GitHub Pages

In repository **Settings → Pages**, choose **GitHub Actions** as the deployment source.

## Data and privacy

Tier ratings and manual progress are stored in your browser's localStorage. Export your progress regularly to back it up or move it to another browser/device. Importing a backup replaces the currently stored overrides.

Steam profile: [imanauditore](https://steamcommunity.com/id/imanauditore). Set **Game details** to Public for Steam sync.


## GitHub cloud sync (one-time setup)

Ratings and progress continue to save locally first. When GitHub is connected, edits are also uploaded to `progress.json` in this repository and restored on another device after that device connects.

### 1. Create a GitHub OAuth App

1. Open GitHub **Settings → Developer settings → OAuth Apps → New OAuth App**.
2. Set Homepage URL to `https://imanbarati.github.io/my-game-backlog/`.
3. Set Authorization callback URL to `https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev/auth/callback` (use the deployed Worker URL).
4. Save the app and copy its Client ID.

The OAuth app requests the `public_repo` scope because the backlog repository is public. This scope can write to any public repository that the authorizing account can access; only connect an OAuth app you trust.

### 2. Deploy the Cloudflare Worker

1. In Cloudflare Workers & Pages, create a Worker named `my-game-backlog-auth`.
2. Paste the contents of `cloudflare-worker/src/index.js`.
3. Add Worker variables/secrets:
   - `GITHUB_CLIENT_ID` (plain text variable)
   - `GITHUB_CLIENT_SECRET` (secret)
   - `PAGES_URL` = `https://imanbarati.github.io/my-game-backlog/`
4. Deploy. Copy the Worker URL.

You can also deploy from this folder with Wrangler after installing it: `npx wrangler deploy`. Add the two GitHub values with `npx wrangler secret put GITHUB_CLIENT_ID` and `npx wrangler secret put GITHUB_CLIENT_SECRET`.

### 3. Configure the site

Edit `config.js` and replace `https://REPLACE-WITH-YOUR-WORKER.workers.dev` with the Worker URL. In the OAuth App, set the callback URL to that same Worker URL plus `/auth/callback`. Commit and push the change.

### Use

Click **Connect GitHub** once per browser/device. After authorization, changes are automatically saved to `progress.json`; on another device, connect the same GitHub account to restore them. The OAuth token is kept in session storage, not committed to the repository. Disconnect by closing the browser session or clearing this site's session storage. Keep using Export progress as an additional backup.

**Security note:** this is a personal backlog sync, not a multi-user service. Do not put private information in the progress file. The Worker source and public client configuration are safe to publish; never commit the OAuth client secret.
