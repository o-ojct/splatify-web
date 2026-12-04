# Splatify Web

Splatify Web is the browser/PWA version of Splatify. It is separate from the Android and iPhone apps.

## Features

- Responsive liquid-glass-inspired interface
- Home, Search, Your Music, Albums, Playlists, and Settings
- Stream songs from the Splatify API
- Import audio files from the current device
- Mini-player and expanded Now Playing screen
- Repeat-one, shuffle, seek, and volume controls
- Dark/light appearance
- Installable PWA with an offline app shell

## Deployment

The site deploys automatically to GitHub Pages whenever a commit is pushed to `main`.

- Repository: https://github.com/o-ojct/splatify-web
- Custom domain: https://splatifymusic.com
- GitHub Actions: https://github.com/o-ojct/splatify-web/actions

GitHub Pages must be enabled for the repository and use **GitHub Actions** as the deployment source. The `CNAME` file contains `splatifymusic.com`.

## Music API

The web app currently connects to:

`https://api.splatifymusic.com/api/songs`

Song records should be JSON objects with a title/name and artist when available, plus a file/filename or a direct URL. Artwork can be supplied as `artwork`, `cover`, or `image`. Audio files served by the API are expected at `/music/<filename>`.

Because the website and API use different hostnames, the API server must allow browser CORS requests from:

- `https://splatifymusic.com`
- `https://www.splatifymusic.com` (if the www hostname is used)

The API hostname must resolve to the running Splatify server through the configured Cloudflare tunnel. GitHub Pages hosts only the website; it does not host or keep the music server running.

## Local imports and playlists

Imported files are currently local to the browser session. They are not uploaded to the server or synced to another device. The API remains the shared music library.
