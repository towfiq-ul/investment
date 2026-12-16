# Investment app – public pages

Static pages for the **Investment** Android app
([Google Play](https://play.google.com/store/apps/details?id=com.advancedinventorybd.investment)),
served by GitHub Pages from the `master` branch root: https://towfiq-ul.github.io/investment/

| Page | File | URL |
| --- | --- | --- |
| Home, with a live demo of the app | `index.html` | https://towfiq-ul.github.io/investment/ |
| How to use (step-by-step guide with app screenshots in `assets/guide/`) | `how-to-use/index.html` | https://towfiq-ul.github.io/investment/how-to-use/ |
| What's new (features by build, newest first) | `whats-new/index.html` | https://towfiq-ul.github.io/investment/whats-new/ |
| Become a beta user | `invite/beta-user/index.html` | https://towfiq-ul.github.io/investment/invite/beta-user/ |
| Privacy policy | `privacy-policy/index.html` | https://towfiq-ul.github.io/investment/privacy-policy/ |
| Delete your data (Play Data safety "Delete data URL") | `delete-data/index.html` | https://towfiq-ul.github.io/investment/delete-data/ |
| Partner sharing: give the app access to a shared file in Drive | `share/index.html` | https://towfiq-ul.github.io/investment/share/ |
| Partner sharing: open the app from a share link (`/open-sit/` opens the SIT test app) | `open/index.html`, `open-sit/index.html` | https://towfiq-ul.github.io/investment/open/ |

| Not found (GitHub Pages serves it for unknown links; uses absolute `/investment/` paths) | `404.html` | – |

Top menu on every page: Self · Partners · Split · (Try it, home page only) · How to use · What's new · Beta program · FAQ · Download.

## Design

The calm, editorial layout of the sister site (Hishab Nikash), in Investment's own brand, styled like a printed statement:

- **Colours:** the app's palette on warm paper `#F7F6F2`: white cards with hairline borders and soft shadows, ink `#101828`,
  navy `#18365D` (buttons, links) with deep navy `#0F2542` / `#0A1B31` for dark bands and the footer, gold `#F2B544` for
  hairlines, the Download button and accents, darker gold `#8A5A00` for gold text on light backgrounds. No glass blur or colour blobs.
- **Type:** the IBM Plex family, from Google Fonts: Plex Serif for headings (italic gold accents), Plex Sans for text (the app's
  font) and Plex Mono for every money figure, eyebrow and step number, so numbers read like a statement.
- **Partner colours** in examples are the app's chart colours: Arif `#2A78D6`, Nadia `#EB6834`, Samir `#1BAF7A`.
- **Shared files:** `assets/site.css` (design) and `assets/site.js` (menu, current-section highlight, reveal on scroll,
  "On this page" highlight, screenshot lightbox for `a.zoom` links). Each page keeps its own styles in its own `<style>` block.
  Pages load `site.css?v=3` and `site.js?v=3`: raise the number after a change so browsers fetch the new file.
- **"Delete your data"** links are bold red everywhere (`class="danger"`, also `.btn.danger`).
- **Logo:** `assets/logo.svg` (vector) and `assets/logo-512.png` (Play Store icon). Feature graphic (the same as on Google Play):
  `assets/feature-graphic.jpg`.

## Interactive views (JavaScript)

Each one has a plain fallback that shows without JavaScript, and none of them moves under *reduce motion*.

- **Home › Split simulator** (`#split`, `assets/home.js`): Bus-0002's capital over 2026 as a stacked band (Arif ৳2,00,000 from
  1 Jan, Nadia +৳1,00,000 from 1 Mar, Samir +৳1,00,000 from 1 Jun). Drag the day the return arrives, or type any amount, and the
  ledger splits it with the app's rule: capital held on that day, shares rounded half up in paisa, any leftover paisa to the
  largest holder. The default (10 Aug, ৳19,800) gives 9,900 / 4,950 / 4,950. Without JavaScript the table shows that split.
- **Home › Screens as a fanned deck:** the screenshots fan out like a hand of cards; arrows, the tick marks, ←/→ keys, swipe or a
  tap on a side card bring one forward; a tap on the front card opens it full size. The deck is built from the `.strip`
  figures (edit captions there; the `<small>` is the description). Without JavaScript the strip shows instead.
- **How to use › Growth line:** the sticky step bar is a rising profit curve with the 10 steps as dots. The gold line climbs to
  where you are in the guide; passed steps turn gold, the current one navy. Without JavaScript the dots are plain links.

## Live demo (home page, "Try it")

`assets/demo.js` and `assets/demo.css` run the whole app in the page with example data: partners Arif, Nadia
and Samir, two buses and a share (BO) account. Nothing is saved or sent.

- **Layout:** inside the page's navy phone frame, it follows the app's v2 design: four tabs in a glass bottom bar with a square +, a + sheet, chip
  forms, detail pages, settings, About, and light and dark mode. It uses IBM Plex Sans, the app's font.
- **Calculations:** it uses the same rules as the app (`Rules.kt`, `Portfolio.kt`, `Shares.kt`, `Reminders.kt`).
- **Dates:** the example data is dated relative to today. Bus-DEMO-0002's latest month is left unpaid, so Home
  always has a return due to Record.
- **Version:** update `VERSION` in `demo.js` with each release.

## Screenshots

`assets/screenshots/` (home page) and `assets/guide/` (How to use) are WebP files made from the app's v2 design.
Make them in the app repo (`screens/v2/`, see its README), then copy them over the files of the same name here.

## Privacy policy

The privacy policy source is `privacy-policy.html` in the app project. Keep the **wording** of both copies the
same; the site copy uses the site layout, with an "On this page" list. The app shows this page in a WebView, and
the Play listing links to it.

## Deploy

Plain HTML, no build step. Push to `master` to deploy. If GitHub Pages registers the push but never starts its
"pages build and deployment" run, request a new build:
`gh api -X POST repos/towfiq-ul/investment/pages/builds`.

On each release:

- add the build to `whats-new/index.html`: the entry, its link in the build list and the version in the header
- update the version in `how-to-use/index.html`
- update `VERSION` in `assets/demo.js`
- update the `<lastmod>` dates in `sitemap.xml`
