# Vinod Enterprise website

A static website for GitHub Pages, with its catalogue in Google Sheets and photos in Google Drive.

- `data/` products, services, categories and shop details. Used only until the database address is set in `admin/config.js`.
- `images/` website photos that are not in Drive.
- `google/Code.gs` the Google Apps Script that reads and saves the catalogue.
- `demo/` sample products, published separately at `/demo/`. Delete this folder and its step in `deploy.yml` to remove it.
- `build.js` and `lib/` turn the data into finished pages. No dependencies.
- `assets/` website styles, scripts and fonts.
- `admin/` the shop manager, used on the web at `/admin/` and inside the desktop app.
- `desktop-app/` the Windows, Mac and Linux app.

Every change on `main`, every save when connected to GitHub, and a half-hourly check run `.github/workflows/deploy.yml`, which builds and publishes the site.

Preview on a computer with Node 22 or newer: `node build.js`, then serve the `_site` folder.

Build the apps: `cd desktop-app && npm install`, then `npm run build:mac`, `build:win` or `build:linux`.

If the site or database address changes, update `admin/config.js` and rebuild the apps.
