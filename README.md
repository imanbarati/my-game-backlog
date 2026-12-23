# My Game Backlog

A personal, privacy-friendly game library that compares a curated catalogue with your Steam play history.

## Features

- Compare the FitGirl Popular Repacks of the Year catalogue with your Steam games.
- Track **Unplayed**, **Played**, **Completed**, and **Dropped** states.
- Search, filter, sort, and view game covers.
- Import/export your personal status overrides as JSON.
- Runs as a static site; no backend or API key required.
- Steam playtime is read from Steam's public profile endpoints when Game Details are public.

## Run locally

Open `index.html` in a modern browser, or serve this directory with any static file server.

## Publish with GitHub Pages

In repository **Settings → Pages**, select **Deploy from a branch**, choose **main** and **/(root)**, then save.

## Data and privacy

Steam data is fetched directly by the browser. Manual status changes and JSON backup stay in your browser. The initial catalogue is a curated seed list; it is not a mirror of repack files and contains no download links.

## Steam profile

Configured profile: [imanauditore](https://steamcommunity.com/id/imanauditore)

If your Steam Game Details are private, Steam cannot provide the owned-games list or playtime. Set **Game details** to Public to enable automatic matching.
