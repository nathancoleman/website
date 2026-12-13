# nathancoleman.dev

Personal site. Plain HTML, CSS, and a few lines of JavaScript — no build step, no
dependencies, no framework. Every file in this repo is the file that ships.

## Structure

```
index.html      Home — an interactive centrepiece, the day job, things I make for fun,
                writing, records. Styled by home.css, driven by home.js.
classic.html    The previous home page, kept as an option ("Original design").
about.html      Long-form bio, full experience timeline, education
projects.html   Land id API, Land id MCP, Music League, Mixtape Hero, BYOK,
                Encrypted Blob Storage, Ion
writing.html    Index of essays, newest first
writing/        One page per essay (imported from world.hey.com/nathan.coleman)
styles.css      All styling. Design tokens live in :root at the top.
main.js         Scroll-reveal only. The site is fully readable without it.
home.css        Home page styling (SF Pro Rounded headings, its own tokens).
home.js         Home page centrepieces: table radio, hold the groove, road case.
favicon.svg     Monogram mark.
images/         Nav avatar, project marks, the Mixtape Hero app screenshot, and
                images/writing/ for images embedded in essays.
```

## Images

`images/nathan.png` is the nav avatar. The project marks are the real app icons
and company logos: `music-league.png` (App Store icon), `mixtape-hero.png`,
`ion.png`, `hashicorp.png`, `workiva.png`. `mixtape-hero-app.png` and `ion-app.png`
are the product screenshots on the projects page.

The HashiCorp and Workiva marks are third-party trademarks, used here to
identify past employers. Swap them for neutral glyphs if that ever becomes a
concern.

## Home page centrepieces

Each visit to `index.html` shows one interactive centrepiece at random. The pill in the
header lets visitors pick one, shuffle, or switch to the original design; the choice is
kept in `localStorage` (`nc-home`). `?home=<radio|groove|case|classic|random>` sets it
from a link. Without JavaScript the page is a plain, complete home page.

Every centrepiece reads its data from the page: the day job is the `[data-work]` rows
(0 is the oldest) and the apps are the `[data-fun]` cards. To add a project, add its row or
card to `index.html`; the radio, the groove's fills and the road case pick it up.

`images/apps/` holds each app's icon and `images/stickers/` the same icons as worn
stickers for the road case. Both come from the app icons in each app's repo.

## Running locally

Open `index.html` directly in a browser, or serve the directory:

```bash
python3 -m http.server 8000
```

## Deploying

Any static host works — GitHub Pages, Netlify, Cloudflare Pages, S3. Upload the
directory as-is; there is nothing to compile.

For GitHub Pages: push to `main`, then enable Pages from the repository root.

## Conventions

- Colors, spacing, radii, and fonts are CSS custom properties in `:root`. Change
  the palette there, not in individual rules.
- The accent blues (`#1155cc`, `#0096ff`) are pulled from the resume.
- Fonts are Space Grotesk (display) and Manrope (body), loaded from Google Fonts.
- Header, footer, and nav markup are duplicated across every page, including
  `writing.html` and each page in `writing/`. That is deliberate — the cost of
  keeping the copies in sync is lower than the cost of introducing a template
  step. Edit all of them when changing nav or footer. Pages in `writing/` use
  `../` for every local link and asset.
- To add an essay: copy an existing page in `writing/`, swap the title, date,
  meta tags, and body, update the older/newer links on its neighbours, and add
  an entry at the top of the list in `writing.html`.
- `prefers-reduced-motion` and print styles are handled at the bottom of
  `styles.css`.
