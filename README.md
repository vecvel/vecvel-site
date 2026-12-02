<p align="center">
  <img src="public/logo.png" alt="Vecvel logo" width="96" height="96">
</p>

<h1 align="center">vecvel.com</h1>

<p align="center">
  The website for Vecvel's apps and games, with a page, privacy policy, terms and support form for each one.
</p>

<p align="center">
  <a href="https://github.com/vecvel/vecvel-site/actions/workflows/ci.yml"><img src="https://github.com/vecvel/vecvel-site/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-proprietary-lightgrey" alt="License: proprietary"></a>
</p>

This is the source of [vecvel.com](https://vecvel.com). It lists every Vecvel app and game, shows where each one is available (Android, iOS, macOS, Windows, Linux and the web), and serves the privacy policy, terms and support desk that the App Store and Google Play listings link to. Everything is stored in Postgres and managed from a built-in admin panel, so adding an app needs no code change.

## Contents

- [Features](#features)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Contributing](#contributing)
- [Security](#security)
- [License](#license)
- [Contact](#contact)

<!-- Demo: add a screenshot or GIF at .github/media/ and reference it here. -->

## Features

- One page per app at `/apps/{slug}` and per game at `/games/{slug}`, listing every platform with its store or download link, or "Coming soon" or "Not available"
- App and game lists at `/apps` and `/games`, filtered by platform (`?platform=android`), and a sidebar built from what is published
- Privacy policy, terms and a support form for each app, generated from defaults unless a custom text is set
- Beta sign-up steps when an app is in testing, and GitHub source and release links
- Admin panel for apps, games, pages, site settings and the contact inbox, with image uploads to Google Drive or local disk
- Old per-platform URLs (`/android/{slug}`, `/ios/{slug}`) redirect permanently to the new ones
- Light and dark themes, installable as a PWA

## Getting started

Requires Node 20 or later and a Postgres database (Neon works).

```bash
npm install
cp .env.example .env   # then fill in DATABASE_URL and the admin account
npm run db:push        # create the tables
npm run db:seed        # create the first admin and default pages
npm run dev            # http://localhost:3000
```

| Variable | Used for |
| --- | --- |
| `DATABASE_URL` | Postgres connection string |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First admin account, created by `npm run db:seed` |
| `BASE_URL` | Public URL in production (optional, defaults to https://vecvel.com) |

The admin panel is at `/protected_vecvel/admin`.

Other commands:

```bash
npx biome ci .     # lint and format check, as in CI
npm run format     # format the code
npx tsc --noEmit   # typecheck
npm run build      # production build
npm start          # serve the build
```

Pushing to `main` deploys to Vercel.

## Project structure

```
src/
  app/            routes: public pages, /apps, /games, admin and API
  components/     apps/ (catalog pieces), admin/, pages/, ui/ (shadcn)
  db/             Drizzle schema and client
  lib/            data loading, platforms, auth, uploads, legal text
  proxy.ts        apps/games redirects and real 404s for unknown slugs
scripts/          seed scripts
public/           logos, icons and static assets
```

## Contributing

Issues and pull requests are welcome. Run `npx biome ci .` and `npm run build` before opening a pull request. Contributions fall under the terms in [LICENSE](LICENSE). Please follow the [code of conduct](CODE_OF_CONDUCT.md).

## Security

Please report vulnerabilities privately, as described in [SECURITY.md](SECURITY.md).

## License

Copyright (c) 2026 Vecvel. All rights reserved. The source is public to read; see [LICENSE](LICENSE) for what is and isn't allowed.

## Contact

support@vecvel.com
