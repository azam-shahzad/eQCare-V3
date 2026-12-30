# eQ Care V3

A clickable prototype of the eQ Care V03 design: 12 modules, each in Classic View and Orbit View. It has 113 pages and 72 popups, built from the Figma page "eQ Care - V03".

It is plain HTML, CSS and JavaScript, with nothing to install.

## Open it

Open `index.html` in a browser.

- Move between modules from the top menu. The toggle at the top right switches between Classic and Orbit.
- Press `/`, or the search button, to jump to any screen by name.
- Every screen has its own address, for example `index.html#to-invoices--invoice-sent`.
- Console: any six digits work as the PIN.

## What is real and what isn't

The data is test data from 29 and 30 December 2026, with team names and booking links replaced by made-up ones. Nothing is sent or saved: buttons that would change data show a "Preview only" message. Tables hold their first page, and search and status filters work on those rows.

The design is 1440 px wide and scales to the window. There is no phone layout yet.

## Files

| Path | What it holds |
| --- | --- |
| `screens/` | One HTML file per screen, and `index.json` with the title, module and view of each |
| `js/flow.js` | What each click opens |
| `js/app.js` | Routing, menus, popups, search, the console timer |
| `js/motion.js`, `css/motion.css` | Animations, matched to eQ Business |
| `js/screens.js` | All screens packed in one file. Built, so don't edit it |
| `css/` | `modules.css` for the modules, two files for the Dashboard, `app.css` for the shell |
| `assets/` | Icons, fonts (Inter and Manrope), the background photo |

After changing a file in `screens/`, run `node tools/build.mjs`.
