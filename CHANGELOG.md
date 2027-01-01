# Changelog

One dated line per change a reader would notice, newest first, written in the commit that makes it (1.0.0, a rewrite, is summarised in one entry instead); an issue the change closes is named as `#N` at the line's end. Lines above the first version heading are unreleased: the next release lists them under its own heading and turns them into its release notes.

- 2027-01-01 Changed the MapLibre CDN script to bundle maplibre-gl 6.23.1, and `Maplace.maplibre` with it: about 43 kB gzip smaller

## 1.3.1 (2026-12-01)

- 2026-12-01 Changed the MapLibre CDN script to bundle maplibre-gl 6.19.0, and `Maplace.maplibre` with it

## 1.3.0 (2026-11-24)

- 2026-11-24 Fixed a tap on a shape on a Google map leaving it hovered: a touch hovers no shape, as it hovers no marker
- 2026-11-24 Changed the MapLibre CDN script to bundle maplibre-gl 6.18.0, and `Maplace.maplibre` with it: its map loads on a page opened directly as a file (`file://`), with no web server
- 2026-11-24 Changed MapLibre's worker error to name a content security policy (`worker-src`) first, and a page opened as a file only for maplibre-gl before 6.17
- 2026-11-23 Fixed a map fitted to its locations leaving some under Maplace.js's own panels on the map (a list or select in a corner), on Google and MapLibre: a fit keeps clear of them, each padding the edge where it costs the map less, and a fit nobody has moved fits again when one grows into what it kept clear.
- 2026-11-23 Added `markerIcon` on `<maplace-map>`, the store's `markerIcon` set from a page's script (a function building each marker's icon from its location, as for locations from `src`), read when the store is made, as `sanitize` is; it wins over the map's `<template data-icon>`.
- 2026-11-23 Fixed reading `route` on a `<maplace-map>` making its store: a framework that reads a property before binding `undefined` (Vue) no longer has a later `sanitize` or `markerIcon` refused; `route` reads `undefined` until the store exists.
- 2026-11-23 Fixed a `<maplace-location>` read before it was connected missing a later template or `data-*` change.
- 2026-11-23 Changed a `<maplace-map>` with `hold` to make its store on `release()` (or when `maplace` or `locations` is first read), not when it connects, so a page's scripts can set its properties first; a bad attribute value is still said at once, and the misuse of its locations, `route`, `src` and `selected-id`, and a refused `sanitize` or `markerIcon` once its store is made.
- 2026-11-22 Added `src` on `<maplace-map>`: its locations from a URL, a list of locations or a GeoJSON FeatureCollection, loaded once the map opens past `hold`, the latest `src` winning; a failed load is a `locations-load-failed` `maplace-error`, the locations kept.
- 2026-11-22 Added a `<maplace-location>`'s `data-*` attributes as its `data`, as `dataset` holds them (`data-time-zone` is `timeZone`), watched like its other attributes.
- 2026-11-21 Added `markerIcon`, the icon of every marker without its own, on `createMaplace` and the shortcut maps, and as a `<template data-icon>` child of `<maplace-map>`; a location's `icon` overrides it.
- 2026-11-21 Changed an editable shape's handles: shown only while it is hovered or selected, on Google and MapLibre, so markers on it stay clear at rest; a press on a handle keeps them through its drag. The conformance suite's editing checks select a location before dragging it.
- 2026-11-21 Changed the default pin to a red dot in a white ring, centred on its point, larger while hovered or selected (selected in a halo of its colour), on Google and MapLibre; on MapLibre, of two pins overlapping, the one whose dot is nearer takes the pointer, and a map fitted to its locations keeps them clear of the attribution while it is open.
- 2026-11-21 Fixed a native select under a list heading: set in level with the heading, with room under it, no longer flush with the panel's edge.
- 2026-11-19 Added `--maplace-pin-background` and `--maplace-pin-border`, which colour the default pins.
- 2026-11-19 Changed the list's rounded corners to 0.5rem.

## 1.2.0 (2026-11-19)

- 2026-11-18 Added dashed and dotted lines: `strokeDash` (`"solid"`, `"dashed"`, `"dotted"`) in a polyline's style and the route's, scaled by the line's width and kept in every state, on Google and MapLibre.
- 2026-11-18 Added a line's travelled part: `progress` (0 to 1) and `travelledStyle` on a polyline and on the route, drawing the part travelled at 40% of the line's opacity and the rest as the line, without computing a route again; on Google, the route is then drawn by Maplace.js in Google's look.
- 2026-11-18 Added `pointAlong(line, fraction)`, the point a fraction of the way along a polyline as drawn or a route result's path, for a marker of your own moving along a line.
- 2026-11-18 Added `active` and `activeStyle` on shapes (the `active` and `active-style` attributes of `<maplace-location>`) and the store's `activeStyle` option: a shape the page marks as its current one is drawn in the hovered look, under hovered and selected.
- 2026-11-18 Changed `ShapeStyle` to no longer extend `LineStyle` whole (it leaves out `strokeDash`, as a closed shape's outline is solid) and the drawable an adapter draws to carry `strokeDash`, `active`, `activeStyle`, `progress` and `travelledStyle`; the conformance suite's new `line-looks` group checks them, so an adapter running every group draws them.
- 2026-11-18 Added routes on MapLibre through your own routing: `createMapLibreAdapter({ computeRoute })`, `createMapLibreMap`'s `computeRoute` and `<maplace-map>`'s `computeRoute` property, a function given each stop where it is drawn (`RouteRequest`) and answering the route's legs and path (`RouteAnswer`), so `setRoute`, `via`, `travelMode`, `avoid`, `routeChange` and `route-failed` work on MapLibre as on Google; the route draws under every location and takes no click
- 2026-11-17 Added group paths: a location's `group` can be a path of up to 3 names, outermost first (`group: ["Europe", "Italy"]`; on `<maplace-location>`, `group='["Europe","Italy"]'`, and a GeoJSON feature's `group` property as a list): the list nests a subgroup's section in its parent's, each a group, a native select naming it by its path ("Europe › Italy"); a group in `setFilter` or a heatmap's `groups` takes its subgroups, matched from the top; and with `groupCounts` a heading counts everything under it
- 2026-11-17 Added `groupFilter` and `groupFilterLabel` to the list view (`group-filter` and `group-filter-label` on `<maplace-map>`, props of `<LocationList>`): a "Groups" button above the list, saying how many are ticked, that opens a checkbox for each group, subgroups nested and a group partly ticked when some of its subgroups are, setting the filter's groups and keeping its query and tags
- 2026-11-17 Changed the types of `Location.group`, `LocationFilter.groups` and `HeatmapOptions.groups` to take a path (`string | readonly string[]`), so TypeScript code reading them as a string narrows them first; and `<maplace-location group>` starting with `[` is read as a JSON path, so a name such as "[Draft] Rome" is misuse there (it still works as a string in `locations`)
- 2026-11-17 Added a heatmap of a store's markers on Google and MapLibre (`heatmap: { groups, maxZoom }`, a marker's `weight`, and `heatmap` and `heatmap-max-zoom` on `<maplace-map>`, `weight` on `<maplace-location>`): the markers in its groups drawn as heat weighted against the heaviest when zoomed out, fading into a dot per marker, sized by its weight, over the 2 zooms before `maxZoom`; the list, search and filter narrow the heat, other groups stay pins, and the selected or hovered one is drawn as a pin over it. A marker in the heat can't have an `icon` or be `editable`; with the `heatmap` capability an adapter declares, and not with `cluster`
- 2026-11-15 Changed a hovered or selected shape's outline to draw over the shapes stacked in front of it on Google and MapLibre, the hovered one's on top, then the selected one's, so a smaller neighbour no longer hides half of it; the shape itself keeps its place, so what the pointer reaches is unchanged, and on Google an editable shape's outline stays where it is
- 2026-11-15 Changed a popup opened by hover (`openOn: "hover"`) to let the pointer through to the map while it shows the hovered location rather than the selected one, on Google and MapLibre: what it covers answers hover and click as if it were not there, so moving between neighbouring shapes no longer sticks to the last one or, on MapLibre, flickers over its own shape; the selected location's popup still takes the pointer, for its close button and links
- 2026-11-15 Added `type: "multipolygon"` locations (`polygons`, each a polygon's `path` and `holes`): several polygons drawn, hovered, selected and listed as one location on Google and MapLibre, shown at their largest polygon, never editable, with the `multipolygon` capability an adapter declares to draw them; code with an exhaustive `switch` or `Record` over a location's or a `Geometry`'s `type`, an adapter's among them, gains a case
- 2026-11-15 Changed `locationsFromGeoJSON` to read a `MultiPolygon` feature as one multipolygon location instead of refusing it
- 2026-11-15 Added `popup-open-on` on `<maplace-map>`: `hover` opens a location's popup under the pointer, as the store's `popup.openOn` does
- 2026-11-15 Fixed a pressed button of the list's area switch, or of the "My location" box, losing its tint under the pointer on a MapLibre map: the tints are background images now, so a page's own colour for the pressed button needs `background` or `background-image` to replace them
- 2026-11-15 Fixed a tap on a touch screen leaving the list's area switch, or the "My location" box, tinted as if hovered
- 2026-11-13 Fixed a MapLibre map under 256px tall, zoomed all the way out, reporting a zoom below 0, which the store refused with an uncaught `invalid-input`: it reports 0
- 2026-11-13 Added `globe` on MapLibre maps (`createMapLibreAdapter`, `createMapLibreMap`, and `globe`, `globe-position` and `globe-label` on `<maplace-map>`): the map opens as a globe, with a toggle on the map that flattens it and turns it back

## 1.1.0 (2026-11-13)

- 2026-11-13 Fixed a Google popup's content sitting 12px from the bubble's left edge but 30px from its right and bottom in Chromium and Safari: its sides and bottom now match the room Google keeps for its scrollbars, 18px there, 12px where it keeps none, and its title lines up with it
- 2026-11-13 Added `geodesic` on a polyline: each segment drawn along its great circle, the shortest way, the same on Google and MapLibre
- 2026-11-13 Added `curve` on a polyline: each segment bowed, for the look, the same on Google and MapLibre

## 1.0.2 (2026-11-09)

- 2026-11-09 Fixed `whenReady()` and `loadState` `ready` on MapLibre (and its adapter's `apply`) resolving before the locations were drawn when MapLibre was slow to load them (its workers starting, a busy machine): they now wait for the load, up to 10 s, and give only the drawing its 1 s cap, so a click or a hover right after finds what was added

## 1.0.1 (2026-11-08)

- 2026-11-08 Changed the MapLibre CDN script to bundle maplibre-gl 6.16.0, and `Maplace.maplibre` with it
- 2026-11-08 Fixed MapLibre maps on maplibre-gl 6.16 and later saying nothing when its worker can't start (a page opened as a file, a content security policy without `worker-src`): the map fails with `provider-load-failed` again
- 2026-11-08 Fixed tools that read only `package.json`'s top-level `types` field, such as npm's types badge, finding no TypeScript types: the field now names the core entry's declarations

## 1.0.0 (2026-11-07)

- 2026-11-07 Changed everything: Maplace.js 1.0 is a rewrite with no jQuery. A list of locations becomes a map with a list kept in sync beside it, on Google Maps or MapLibre, from HTML, a page's own script, a bundler or React; see [the README](README.md), [MIGRATION.md](MIGRATION.md) for moving a 0.2 page, and [the 1.0 RFC](docs/rfc-1.0.md)
- 2026-11-07 Changed the npm package's name to `@maplacejs/maplace` (0.2 was `maplace-js`)
- 2026-11-07 Changed the licence from MIT to Apache-2.0
- 2026-11-07 Changed what Maplace.js needs: evergreen browsers (ES2022) and ES modules only, with no CommonJS build; React 19 for `@maplacejs/maplace/react`, and `maplibre-gl` installed beside `@maplacejs/maplace/maplibre`, both optional peers
- 2026-11-07 Removed 0.2's API: `new Maplace(options).Load()`, its options and its callbacks each have a 1.0 replacement, named in [MIGRATION.md](MIGRATION.md)
- 2026-11-07 Added a headless store, `createMaplace`, holding the locations, the selection, hover, a filter, a route and the view, with an event for each change, drawn on a map by a provider's adapter
- 2026-11-07 Added `<maplace-map>` and `<maplace-location>` (`@maplacejs/maplace/element`): a map, its list and its locations written in HTML, with `maplace-*` DOM events, and template types for Vue and Svelte
- 2026-11-07 Added three CDN scripts and no build step: Google's, Google's with clustering, and MapLibre's with maplibre-gl bundled, each pinnable with an integrity hash and setting a `Maplace` global for a page's own script
- 2026-11-07 Added `@maplacejs/maplace/google`: Google Maps through its current libraries (advanced markers, map IDs, Routes), `createGoogleMap` as 0.2's one call, and Maps JS added to the page by Maplace.js itself given `apiKey`
- 2026-11-07 Added `@maplacejs/maplace/maplibre`: MapLibre GL JS on OpenFreeMap's tiles or any style, with no key, drawing everything Google does but routes
- 2026-11-07 Added `@maplacejs/maplace/react`: `<MaplaceProvider>`, `<MaplaceMap>`, `<LocationList>`, `<MapControl>`, `<MyLocation>` and `useMaplace()`, popups and markers as React content, ready for Server Components
- 2026-11-07 Added HTML popups made safe: `content` as text or a node of yours, and `html` passed through your sanitizer (`sanitize`), never written to the page as it came
- 2026-11-07 Added support for a strict Content Security Policy: no inline styles (default styles are adopted stylesheets), a `nonce` for the Maps JS script Maplace.js adds, and the MapLibre script's worker started from a `blob:` URL
- 2026-11-07 Added the map's look per provider: on Google a map ID, a light, dark or system colour scheme and Google's map options (`color-scheme`, `map-options`); on MapLibre any style URL or style object (`map-style`)
- 2026-11-07 Added drawing on a map of your own: hand Maplace.js an existing Google or MapLibre map and it adds its markers, shapes and list without moving or removing your map
- 2026-11-07 Added markers (the provider's pin, an image or your own HTML), circles, polylines and polygons, each selectable and hoverable with styles of its own for both, and editable by dragging, the edit reported as it happens
- 2026-11-07 Added clustering on both providers (`cluster`), keeping thousands of points fast
- 2026-11-07 Added routes on Google: a drive through your locations, passing through via points, avoiding tolls, highways or ferries, with turn-by-turn steps for each leg
- 2026-11-07 Added the list view, in sync with the map either way: grouped, as a list or a native select, with a "fit all" entry, a heading and group counts, or a list view of your own through `defineListView`
- 2026-11-07 Added `mapClick`, a click on the map itself with its position, for a page adding a place where the visitor clicks, as 0.2's `listeners` allowed; and `listed: false`, a location on the map but in no list, as 0.2's `on_menu: false`
- 2026-11-07 Added search and filters: a search box over the list, `setFilter({ query, groups, tags })`, and a location's `tags` and `searchText`
- 2026-11-07 Added a list that follows the map: "This area" lists only what is in view, following the map as it moves
- 2026-11-07 Added "My location": the visitor's position asked for only on a press, and the list sorted by distance from it or from any point
- 2026-11-07 Added an Open in Maps link and a directions link at the end of a popup
- 2026-11-07 Added accessibility throughout: the list and the markers usable by keyboard, a link to skip the map, each selection announced and focus kept where it was; the site's accessibility statement says what was tested
- 2026-11-07 Added default styles that any rule of your page wins over, classes and custom properties to style by, and `data-maplace-unstyled` to turn the defaults off
- 2026-11-07 Added consent-friendly loading: `hold`, with a ready-made "Load map" panel naming the provider, and `loading="lazy"`, so nothing reaches the provider until the visitor allows it or scrolls to the map
- 2026-11-07 Added `url-state`: the selection kept in the page's address, a link to share, back and forward stepping through it
- 2026-11-07 Added the map's first view from HTML: `center` and `zoom`, `selected-id`, or a location's own `zoom`
- 2026-11-07 Added `locationsFromGeoJSON`, turning a GeoJSON FeatureCollection's points, lines and polygons into locations #188
- 2026-11-07 Added a recipe for addresses: a short Node script that geocodes a file of places once, before the page ships #174
- 2026-11-07 Added maps that cope with real pages: a map in a closed tab or a hidden panel, or resized, shows its view again when it comes back, and a page with many maps doesn't run out of WebGL contexts
- 2026-11-07 Added TypeScript types for the whole API, and errors with a code and the field at fault for every misuse
- 2026-11-07 Added `@maplacejs/maplace/testing`: the conformance suite Maplace.js's own adapters pass, for proving an adapter of your own
- 2026-11-07 Added a new site at maplacejs.com: 25 examples, each run live as HTML, Script, Bundler and React on both providers; a reference page for each part of the API; a snippet builder taking CSV, JSON, GeoJSON or a 0.2 config; and the docs in Markdown with an agent skill for AI tools
- 2026-11-07 Added contributing rules, a security policy, a code of conduct and forms for bug reports and feature requests

## 0.2.10 (2017-04-02)

- 2017-04-02 Fixed `afterRoute` not passing the status or location of a dragged route #147 #139
- 2017-04-02 Added a listener for `insert_at` polygon events #164

## 0.2.9 (2017-03-26)

- 2017-03-26 Fixed `afterCloseInfowindow` not firing after a close #137
- 2017-03-26 Changed every event function to run with the current Maplace instance as `this`

## 0.2.8 (2017-03-26)

- 2017-03-26 Fixed controls duplicated by `SetLocations` #161
- 2017-03-26 Fixed setting the info windows' `maxWidth` #160

## 0.2.7 (2016-03-12)

- 2016-03-12 Fixed 0.2.6 not loading maps #132
- 2016-03-12 Fixed the documented listener example #127

## 0.2.0 (2015-12-21)

- 2015-12-21 Changed to jQuery ~2.1
- 2015-12-21 Changed the build's output directory from `src` to `dist`, built with Grunt
- 2015-12-21 Changed the in-map menu's default border colour to match Google Maps' new UI

## 0.1.3 (2014-07-12)

- 2014-07-12 Added circles, mixed with markers
- 2014-07-12 Removed the `hide_marker` option, for consistency with `visible`
- 2014-07-12 Added the map's initial centre and zoom
- 2014-07-12 Fixed editable polylines and polygons with visible markers
- 2014-07-12 Added drag events for markers, circles, polylines and polygons
- 2014-07-12 Changed public functions to return `this`, for chaining
- 2014-07-12 Changed the `commons` option to `shared`, which each location's own options override
- 2014-07-12 Changed the debug output

## 0.1.2 (2014-01-07)

- 2014-01-07 Fixed several bugs

## 0.1.0 (2013-02-22)

- 2013-02-22 Added Maplace.js: Google Maps locations with a menu, from a list
