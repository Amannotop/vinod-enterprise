# Vinod Enterprise website

A static website for GitHub Pages, with an admin that saves straight to this repository.

- `data/` products, services, categories and shop details. The admin edits these.
- `images/` photos uploaded through the admin.
- `build.js` and `lib/` turn the data into finished pages. No dependencies.
- `assets/` website styles, scripts and fonts.
- `admin/` the shop manager, used on the web at `/admin/` and inside the desktop app.
- `desktop-app/` the Windows, Mac and Linux app.

Every change on `main` runs `.github/workflows/deploy.yml`, which builds and publishes the site.

Preview on a computer with Node 22 or newer: `node build.js`, then serve the `_site` folder.

Build the apps: `cd desktop-app && npm install`, then `npm run build:mac`, `build:win` or `build:linux`.

If the repository is renamed or moved, update `admin/config.js` and rebuild the apps.
