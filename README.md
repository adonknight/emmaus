# Emmaus

A Catholic Scripture companion. Static, mobile-first PWA; no account, API key, server-side code, or build step is needed.

## Publish to GitHub Pages

1. Create a GitHub repository named `emmaus`. A public repository can use GitHub Pages on the free plan.
2. Extract the release ZIP. Upload **the contents** (not the enclosing folder) to the root of the repository, including the `data` and `icons` directories. Commit to `main`.
3. Open **Settings → Pages**. Under Build and deployment choose **Deploy from a branch**, then `main` and `/ (root)`. Save.
4. Open the Pages URL GitHub provides. Check all five sections, particularly Beyond the Readings, on the actual HTTPS site before distributing it.
5. On iPhone/iPad open the site in Safari and use Share → Add to Home Screen. On Android or desktop use your browser's installation option, when available.

For local development: run `python -m http.server 8000` in this directory and open `http://localhost:8000`. Opening `index.html` directly as a file is not the same as serving a PWA.

## Features

- Sacred Scripture: all 73 books, chapter dropdowns, 1,334 indexed units including Esther's six lettered additions, links to Ascension RSV-2CE and timestamped YouTube NAB/NRSV recordings.
- Salvation History: central narrative, 14 books/364 chapters, manually saved place, previous/next, era and book/chapter selection.
- Historical Periods: twelve colour-coded periods, narrative and supplemental filters.
- Scripture Discovery: Expanded Horizons (equal canon groups), Across the Ages, Beyond the Narrative, Deuterocanonical Focus, Entire Scripture, and Custom Discovery (12 adjustable weights); optional avoidance of recent suggestions.
- Beyond the Readings: live Canadian-calendar Universalis JSONP, available reading text first, podcast buttons, then chapter-context links with lectionary references. Direct Universalis link on feed failure.
- Local device preferences, manual bookmarks, optional recently opened links, export/import, light/dark/device theme, install manifest and service worker. No completion or streak statistics. No embedded audio, automatic playback tracking, or account sync.

## Data and sources

`data/scripture.json` derives from the working Scripture index supplied during the project. It stores navigation metadata, not full Bible texts or audio. Source translations: 63 NAB books and 10 NRSV books. Four one-chapter recordings link to the whole book. Esther's lettered additions are separate navigation units. Historical associations follow the agreed Jeff Cavins framework; colors use independently chosen hex values. This project is independent of Ascension. Review any necessary rights for redistribution of the classification and confirm that recordings are authorized before public distribution.

Daily readings are loaded on demand from the Universalis Canadian-calendar JSONP endpoint; the project owner reports permission. See https://universalis.com/n-jsonp-technical.htm. The live response's copyright notice is rendered. The feed's translation and calendar are not a guarantee of exact Canadian official lectionary wording. The app does not store or bundle reading text. Third-party links and scripts remain subject to their own availability and terms.

The reference parser recognizes common book names, abbreviated names, dual Psalm numbering, discontinuous verses, and cross-chapter ranges. Complex references, canticles, alternative readings, and translation-specific verse boundaries may need manual selection. The existing Joel, Malachi and Esther chapter context mappings are retained; not every Ascension destination or audio timestamp has been individually playback-verified. The UI uses context links and notes instead of promising exact verse equivalence. Daniel 3 is mixed protocanonical/deuterocanonical material, not separately indexed.

## Pre-release testing

- Confirm the live Universalis feed returns the correct local date, complete text (including the Psalm, when supplied), references and visible copyright. If it provides only a reference, the app links to Universalis; it does not fabricate the text. Confirm Sunday second readings and alternate readings behavior.
- Check both links for a selection of books and the special mappings (Esther, Joel, Malachi, Daniel). Check the corrected Daniel 11 at 50:40 and Acts 26 at 2:06:04.
- Verify on actual iOS Safari/installed PWA and Android Chrome: install, offline reload after an online visit, external links, storage persistence, export/import, theme, touch layout and accessibility. Local data may be cleared by the browser or user.
- For future releases, increment `CACHE` in `sw.js` so the new app shell is cached. Do not add live reading payloads or external audio to the cache.

## Files

- `index.html`: app shell
- `style.css`: responsive light/dark design
- `app.js`: navigation, bookmarks, discovery, Universalis and context parsing
- `data/scripture.json`: normalized book/chapter/time/period index
- `manifest.webmanifest`, `sw.js`, `icons/`: PWA configuration and artwork

The generated icon is original project artwork inspired by traditional sacred iconography; it is not a historical painted icon.
