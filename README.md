# nathancoleman.dev

The Station portfolio is static HTML, CSS and JavaScript. GitHub Pages publishes the repository root on main. Keep CNAME in place. Run locally with `python3 -m http.server 8000`.

- `index.html` and `home.js` contain the playable synth, featured work, writing and side projects. Keep the Vinyl Crate anchor for incoming links.
- `projects.html` uses native expandable sections. Project IDs are shareable URL fragments.
- `about.html`, `writing.html` and `writing/` contain the biography and essays. Keep the header and footer consistent across pages. Use relative paths from nested pages.
- `station.css` and `pages.css` style the site. `station.js` handles shared controls and project links.
- `theme.js` picks an accent once per tab using session storage. Use `?color=orange`, `blue`, `purple` or `green` to force a color.
- Station SVGs supply the header and browser icons. The default favicon and touch icon use orange.
- Each page has a 1200 × 630 PNG in `images/social/`. When adding an essay, update the canonical URL, social metadata, structured data, neighboring articles, writing index and homepage list.

## Terrain sequencer

Synth is the default on page load. Terrain uses four local 256 × 256 elevation grids from [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) ([credits](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)). Each .bin file contains row-major little-endian unsigned 16-bit decimeters, north at the top. Negative elevations are clamped to sea level. These routes are for music only. Use an HTTP server locally so fetch can load the grids.

The presets in home.js define the grid name, Web Mercator zoom, latitude, contour interval in meters and route points. The longitudes array follows the same order. Terrain mode styling lives in terrain.css.
