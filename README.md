# BonaFried Co. — student project website

A static website (HTML, CSS and vanilla JavaScript) for **BonaFried Co.**, a Nashville hot chicken spot in Hiranandani Meadows, Thane West.

> **Student Project Notice:** This website has been independently designed and developed solely for academic assignment purposes. It is not the official website of BonaFried Co. and is not affiliated with or operated by the business.

## Project structure

```
index.html                 the whole page (all sections)
style.css                  all styling, in numbered sections
script.js                  all interactions, in numbered sections
assets/
  images/                  photos and menu card from the business's materials
  logo/                    the business's own logo (circle-cropped) and favicons
.nojekyll                  tells GitHub Pages to serve the files as they are
```

No build step, no npm, no framework. Every path is relative, so the site works from a repository sub-path such as `https://username.github.io/bonafried-website/`.

## What to check or change before you submit

| What | Where | Notes |
|---|---|---|
| Phone number `095948 21965` | `index.html`, search for `919594821965` (3 places: the call link, the WhatsApp link, and `data-wa` on the form) | Taken from the printed menu card. Confirm it is right. |
| Google Maps pin | `index.html`, the `<iframe id="mapFrame">` `src`, plus the two map buttons (`dirBtn`, `openMapBtn`) and the "Read all reviews" link | See "Making the map exact" below. |
| Menu prices | `index.html`, the `data-price` attributes in the menu cards | From the in-store menu card. |
| Opening hours | `index.html` (hours table) and `script.js` (`OPEN_MIN`, `CLOSE_MIN`, `CLOSED_DAY`) | 6:00 PM to 10:30 PM, closed Mondays. |

### Making the map exact
The map currently searches for `BonaFried Co Hiranandani Meadows Thane`. No API key is needed, but Google picks the first match, so check the pin after you publish. To lock it to the exact listing:

1. Open the business in Google Maps and click **Share**, then **Embed a map**.
2. Copy only the address inside `src="..."` from the HTML it gives you.
3. Paste it over the `src` of `<iframe id="mapFrame">` in `index.html`.
4. Open the business's **Share** link in the same menu and paste it into the `href` of the "Open in Google Maps" button. Use the same link for the "Read all reviews" button.

## Run it on your computer

Open `index.html` by double-clicking it, or serve the folder so everything behaves exactly as online:

```
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Publish with GitHub Pages

**Without git (easiest)**

1. Sign in at github.com, click **New repository**, name it (for example `bonafried-website`), keep it **Public**, and click **Create repository**.
2. Click **uploading an existing file**. Open the unzipped project folder and drag in its **contents** (`index.html`, the `assets` folder, `README.md`, `.nojekyll`), not the zip file itself. Click **Commit changes**.
3. Go to **Settings, then Pages**. Under **Build and deployment**, set **Source** to *Deploy from a branch*, choose branch **main** and folder **/ (root)**, then click **Save**.
4. Wait one to three minutes and refresh the Pages screen. It shows your live address: `https://<your-username>.github.io/<repo-name>/`.

**With git**

```
git init
git add .
git commit -m "BonaFried Co. student website"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

Then do step 3 above.

### Verify the live site
- The page opens at the GitHub Pages address and the logo and photos all appear.
- The red student-project strip is visible at the very top.
- Every menu link scrolls to its section, and the mobile menu opens on a phone.
- The map shows the right place; **Get directions** opens Google Maps.
- The Call, WhatsApp and Instagram buttons open the right places.
- Send a test message through the form. It should open WhatsApp with your text ready.
- Open the site on a phone and check that nothing runs off the screen.

## Tools used
HTML5, CSS3, vanilla JavaScript (IntersectionObserver, requestAnimationFrame, Intl.DateTimeFormat), Lenis smooth scrolling (optional, loaded from a CDN), Google Fonts (Alfa Slab One, Outfit, Caveat Brush), and an embedded Google Map.

## Credits
The BonaFried Co. name, logo, menu card and photographs belong to the business and its customers and are used only for this academic project. Reviews are quoted from public Google reviews.
