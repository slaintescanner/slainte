import { COUNTIES, IRELAND_PROJECTION } from "./ireland-data";
import { COUNTY_DETAIL } from "./ireland-detail";
import { MAPLIBRE_CSS, MAPLIBRE_JS } from "./maplibre-source";

/**
 * The walk map's live map: one page that carries its own map engine (MapLibre), the county outlines
 * and Sláinte's map style, and draws OpenFreeMap's street data under them. The phone shows it in a
 * web view and Quick view in a frame; both talk to it with the messages below.
 */

export type MapRoute = {
  island: string;
  /** [lng, lat] pairs. */
  walked: [number, number][];
  ahead: [number, number][];
  at: [number, number];
  stops: { name: string; lng: number; lat: number; end: boolean }[];
};

export type MapState = {
  scheme: "light" | "dark";
  /** Counties walked in. */
  walked: string[];
  routes: MapRoute[];
  /** Saved walks, each path a list of [lat, lng]. */
  walks: { id: string; loop: boolean; path: number[][] }[];
  /** How much of the bottom of the map the screen's card covers. */
  pad: number;
};

export type MapCommand =
  | ({ type: "state" } & MapState)
  | { type: "select"; county: string | null; fit: boolean }
  | { type: "home" }
  | { type: "walk"; id: string }
  | { type: "go"; lng: number; lat: number; zoom: number }
  | { type: "locate"; lng: number; lat: number };

export type MapEvent =
  | { type: "hello" }
  | { type: "ready" }
  | { type: "failed" }
  | { type: "county"; name: string }
  | { type: "walk"; id: string }
  | { type: "stop"; island: string; name: string }
  | { type: "pin"; island: string }
  | { type: "clear" }
  | { type: "link"; url: string };

/** A message from the page, or null when it is not one of ours. */
export function mapEvent(data: unknown): MapEvent | null {
  if (typeof data !== "string" || data.length > 2000) return null;
  try {
    const m = JSON.parse(data) as { slainteMap?: unknown; type?: unknown };
    return m.slainteMap === 1 && typeof m.type === "string" ? (m as unknown as MapEvent) : null;
  } catch {
    return null;
  }
}

// Kept free of backticks, backslashes and dollar braces, so it can sit in this template as it is.
const SCRIPT = `
(function () {
  var D = window.__DATA;
  function send(m) {
    m.slainteMap = 1;
    var s = JSON.stringify(m);
    if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(s);
    else if (window.parent && window.parent !== window) window.parent.postMessage(s, "*");
  }

  var P = D.proj;
  var cosk = Math.cos((P.lat0 * Math.PI) / 180) * P.k;
  function ll(x, y) {
    return [Math.round((x / cosk + P.lon0) * 1e5) / 1e5, Math.round((P.lat1 - y / P.k) * 1e5) / 1e5];
  }

  var bounds = {};
  var shapes = [];
  var countyFeatures = D.counties.map(function (c) {
    var b = [180, 90, -180, -90];
    var polys = c.rings.map(function (r) {
      var ring = [];
      for (var i = 0; i < r.length; i += 2) {
        var p = ll(r[i], r[i + 1]);
        ring.push(p);
        if (p[0] < b[0]) b[0] = p[0];
        if (p[1] < b[1]) b[1] = p[1];
        if (p[0] > b[2]) b[2] = p[0];
        if (p[1] > b[3]) b[3] = p[1];
      }
      ring.push(ring[0]);
      return [ring];
    });
    bounds[c.name] = b;
    shapes.push({ name: c.name, b: b, polys: polys });
    return { type: "Feature", properties: { name: c.name, land: c.land }, geometry: { type: "MultiPolygon", coordinates: polys } };
  });
  var nameFeatures = D.counties.map(function (c) {
    return { type: "Feature", properties: { name: c.name, sort: -c.room }, geometry: { type: "Point", coordinates: ll(c.label[0], c.label[1]) } };
  });
  function fc(features) {
    return { type: "FeatureCollection", features: features };
  }
  var COUNTIES_FC = fc(countyFeatures);
  var NAMES_FC = fc(nameFeatures);

  function countyAt(lng, lat) {
    for (var i = 0; i < shapes.length; i++) {
      var s = shapes[i];
      if (lng < s.b[0] || lng > s.b[2] || lat < s.b[1] || lat > s.b[3]) continue;
      for (var k = 0; k < s.polys.length; k++) {
        var r = s.polys[k][0];
        var hit = false;
        for (var a = 0, z = r.length - 1; a < r.length; z = a++) {
          if (r[a][1] > lat !== r[z][1] > lat && lng < ((r[z][0] - r[a][0]) * (lat - r[a][1])) / (r[z][1] - r[a][1]) + r[a][0]) hit = !hit;
        }
        if (hit) return s.name;
      }
    }
    return null;
  }

  var PAL = {
    light: {
      sea: "#0b4f57", land: "#e9edd6", unwalked: "#d3dcae", walked: "#1d6b2a", wood: "#a9c98f", grass: "#c5dba3", sand: "#efe6c0",
      building: "#d7dabf", road: "#ffffff", roadCase: "#c2c9a6", major: "#fff3c9", majorCase: "#d3c489", path: "#8f7f58", rail: "#b3b79d",
      hedge: "#2f5a22", ink: "#12351f", halo: "#f4f6e8", seaInk: "#bfe6df", walk: "#0f4a1c", walkCase: "#ffffff", claim: "#f6c61f", claimEdge: "#8a6500",
      route: "#ffffff", routeCase: "#12351f", sign: "#5a3418"
    },
    dark: {
      sea: "#062a2f", land: "#1a211b", unwalked: "#263328", walked: "#2e8b3c", wood: "#22331f", grass: "#243821", sand: "#2c2a1f",
      building: "#2b322b", road: "#3d473d", roadCase: "#141a15", major: "#565a41", majorCase: "#141a15", path: "#7d765a", rail: "#3b413b",
      hedge: "#6a9a55", ink: "#e8efdc", halo: "#10160f", seaInk: "#7fb5ae", walk: "#b5f0bd", walkCase: "#0c120c", claim: "#f6c61f", claimEdge: "#f6c61f",
      route: "#ffffff", routeCase: "#0c120c", sign: "#f0c9a4"
    }
  };

  var S = { scheme: "light", walked: [], routes: [], walks: [], pad: 0 };
  var selected = null;
  var map = null;
  var markers = [];
  var me = null;
  // Whether the person has moved the map themselves yet.
  var touched = false;

  function lngLat(path) {
    return path.map(function (p) { return [p[1], p[0]]; });
  }
  function routesFC() {
    var out = [];
    S.routes.forEach(function (r) {
      if (r.ahead.length > 1) out.push({ type: "Feature", properties: { kind: "ahead" }, geometry: { type: "LineString", coordinates: r.ahead } });
      if (r.walked.length > 1) out.push({ type: "Feature", properties: { kind: "walked" }, geometry: { type: "LineString", coordinates: r.walked } });
    });
    return fc(out);
  }
  function stopsFC() {
    var out = [];
    S.routes.forEach(function (r) {
      r.stops.forEach(function (s) {
        if (!s.end) out.push({ type: "Feature", properties: { name: s.name, island: r.island }, geometry: { type: "Point", coordinates: [s.lng, s.lat] } });
      });
    });
    return fc(out);
  }
  function walksFC() {
    return fc(S.walks.filter(function (w) { return w.path.length > 1; }).map(function (w) {
      return { type: "Feature", properties: { id: w.id }, geometry: { type: "LineString", coordinates: lngLat(w.path) } };
    }));
  }
  function loopsFC() {
    return fc(S.walks.filter(function (w) { return w.loop && w.path.length > 2; }).map(function (w) {
      var ring = lngLat(w.path);
      ring.push(ring[0]);
      return { type: "Feature", properties: { id: w.id }, geometry: { type: "Polygon", coordinates: [ring] } };
    }));
  }
  function dotsFC() {
    return fc(S.walks.filter(function (w) { return w.path.length > 0; }).map(function (w) {
      return { type: "Feature", properties: { id: w.id }, geometry: { type: "Point", coordinates: [w.path[0][1], w.path[0][0]] } };
    }));
  }

  var poly = ["match", ["geometry-type"], ["MultiPolygon", "Polygon"], true, false];
  var line = ["match", ["geometry-type"], ["LineString", "MultiLineString"], true, false];
  var label = ["coalesce", ["get", "name:en"], ["get", "name"]];
  function cls(list) {
    return ["all", line, ["match", ["get", "class"], list, true, false]];
  }
  function z(stops) {
    return ["interpolate", ["exponential", 1.5], ["zoom"]].concat(stops);
  }
  var isWalked = ["boolean", ["feature-state", "walked"], false];
  var isChosen = ["boolean", ["feature-state", "chosen"], false];

  function style(c) {
    var round = { "line-cap": "round", "line-join": "round" };
    var routeFade = ["interpolate", ["linear"], ["zoom"], 10.5, 1, 12.5, 0];
    function place(id, kind, minzoom, size, font) {
      return {
        id: id, type: "symbol", source: "omt", "source-layer": "place", minzoom: minzoom, filter: ["==", ["get", "class"], kind],
        layout: { "text-field": label, "text-font": [font], "text-size": size, "text-max-width": 8, "text-padding": 6 },
        paint: { "text-color": c.ink, "text-halo-color": c.halo, "text-halo-width": 1.4 }
      };
    }
    return {
      version: 8,
      glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
      sources: {
        omt: { type: "vector", url: "https://tiles.openfreemap.org/planet" },
        counties: { type: "geojson", data: COUNTIES_FC, promoteId: "name", tolerance: 0.3, buffer: 32 },
        names: { type: "geojson", data: NAMES_FC },
        routes: { type: "geojson", data: routesFC() },
        stops: { type: "geojson", data: stopsFC() },
        walks: { type: "geojson", data: walksFC() },
        loops: { type: "geojson", data: loopsFC() },
        dots: { type: "geojson", data: dotsFC() }
      },
      layers: [
        { id: "land", type: "background", paint: { "background-color": c.land } },
        {
          id: "counties", type: "fill", source: "counties",
          paint: {
            "fill-color": ["case", isWalked, c.walked, c.unwalked],
            "fill-opacity": ["interpolate", ["linear"], ["zoom"], 8.5, 1, 11, ["case", isWalked, 0.55, 0.5], 13.5, ["case", isWalked, 0.22, 0]]
          }
        },
        { id: "sand", type: "fill", source: "omt", "source-layer": "landcover", minzoom: 9, filter: ["all", poly, ["==", ["get", "class"], "sand"]], paint: { "fill-color": c.sand, "fill-opacity": 0.7 } },
        { id: "grass", type: "fill", source: "omt", "source-layer": "landcover", minzoom: 10, filter: ["all", poly, ["==", ["get", "class"], "grass"]], paint: { "fill-color": c.grass, "fill-opacity": 0.6 } },
        { id: "wood", type: "fill", source: "omt", "source-layer": "landcover", minzoom: 9, filter: ["all", poly, ["==", ["get", "class"], "wood"]], paint: { "fill-color": c.wood, "fill-opacity": ["interpolate", ["linear"], ["zoom"], 9, 0.25, 12, 0.6] } },
        { id: "water", type: "fill", source: "omt", "source-layer": "water", filter: ["all", poly, ["!=", ["get", "brunnel"], "tunnel"]], paint: { "fill-color": c.sea, "fill-antialias": true } },
        { id: "waterway", type: "line", source: "omt", "source-layer": "waterway", minzoom: 8, filter: line, layout: round, paint: { "line-color": c.sea, "line-width": z([8, 0.6, 14, 2.5, 18, 8]) } },
        { id: "building", type: "fill", source: "omt", "source-layer": "building", minzoom: 13.5, paint: { "fill-color": c.building, "fill-opacity": ["interpolate", ["linear"], ["zoom"], 13.5, 0, 15, 1] } },
        { id: "rail", type: "line", source: "omt", "source-layer": "transportation", minzoom: 11, filter: cls(["rail"]), paint: { "line-color": c.rail, "line-width": z([11, 0.6, 16, 2]) } },
        { id: "path", type: "line", source: "omt", "source-layer": "transportation", minzoom: 13, filter: cls(["path", "track"]), layout: round, paint: { "line-color": c.path, "line-width": z([13, 0.7, 18, 3]), "line-dasharray": [2, 2] } },
        { id: "minor-case", type: "line", source: "omt", "source-layer": "transportation", minzoom: 13, filter: cls(["minor", "service"]), layout: round, paint: { "line-color": c.roadCase, "line-width": z([13, 2.2, 18, 16]) } },
        { id: "major-case", type: "line", source: "omt", "source-layer": "transportation", minzoom: 10, filter: cls(["primary", "secondary", "tertiary", "trunk", "motorway"]), layout: round, paint: { "line-color": c.majorCase, "line-width": z([10, 1.6, 14, 6, 18, 24]) } },
        { id: "minor", type: "line", source: "omt", "source-layer": "transportation", minzoom: 11, filter: cls(["minor", "service"]), layout: round, paint: { "line-color": c.road, "line-width": z([11, 0.4, 13, 1.2, 18, 13]) } },
        { id: "major", type: "line", source: "omt", "source-layer": "transportation", minzoom: 7, filter: cls(["primary", "secondary", "tertiary", "trunk"]), layout: round, paint: { "line-color": c.road, "line-width": z([7, 0.4, 10, 1, 14, 4.5, 18, 21]), "line-opacity": ["interpolate", ["linear"], ["zoom"], 7, 0.5, 10, 1] } },
        { id: "motorway", type: "line", source: "omt", "source-layer": "transportation", minzoom: 6, filter: cls(["motorway"]), layout: round, paint: { "line-color": c.major, "line-width": z([6, 0.5, 10, 1.4, 14, 5, 18, 22]) } },
        { id: "borders", type: "line", source: "counties", layout: { "line-join": "round" }, paint: { "line-color": c.hedge, "line-opacity": 0.75, "line-width": ["interpolate", ["linear"], ["zoom"], 4, 0.4, 7, 1, 12, 2.2] } },
        { id: "chosen-case", type: "line", source: "counties", layout: { "line-join": "round" }, paint: { "line-color": c.routeCase, "line-width": 6, "line-opacity": ["case", isChosen, 0.45, 0] } },
        { id: "chosen", type: "line", source: "counties", layout: { "line-join": "round" }, paint: { "line-color": "#ffffff", "line-width": 3, "line-opacity": ["case", isChosen, 1, 0] } },
        { id: "loops", type: "fill", source: "loops", paint: { "fill-color": c.claim, "fill-opacity": 0.32 } },
        { id: "loops-edge", type: "line", source: "loops", minzoom: 9, layout: round, paint: { "line-color": c.claimEdge, "line-width": 1.5, "line-opacity": 0.8 } },
        { id: "walks-case", type: "line", source: "walks", minzoom: 9, layout: round, paint: { "line-color": c.walkCase, "line-width": z([9, 3, 14, 7, 18, 10]) } },
        { id: "walks", type: "line", source: "walks", minzoom: 9, layout: round, paint: { "line-color": c.walk, "line-width": z([9, 1.5, 14, 4, 18, 6]) } },
        { id: "route-case", type: "line", source: "routes", layout: round, paint: { "line-color": c.routeCase, "line-opacity": ["interpolate", ["linear"], ["zoom"], 10.5, 0.55, 12.5, 0], "line-width": ["interpolate", ["linear"], ["zoom"], 4, 3, 9, 6] } },
        { id: "route-ahead", type: "line", source: "routes", filter: ["==", ["get", "kind"], "ahead"], layout: round, paint: { "line-color": c.route, "line-opacity": routeFade, "line-width": ["interpolate", ["linear"], ["zoom"], 4, 1.4, 9, 3], "line-dasharray": [0.2, 2.2] } },
        { id: "route-walked", type: "line", source: "routes", filter: ["==", ["get", "kind"], "walked"], layout: round, paint: { "line-color": c.route, "line-opacity": routeFade, "line-width": ["interpolate", ["linear"], ["zoom"], 4, 2, 9, 4] } },
        { id: "water-name", type: "symbol", source: "omt", "source-layer": "water_name", minzoom: 7, layout: { "text-field": label, "text-font": ["Noto Sans Italic"], "text-size": 12, "text-max-width": 6, "text-letter-spacing": 0.08 }, paint: { "text-color": c.seaInk, "text-halo-color": c.sea, "text-halo-width": 1 } },
        { id: "road-name", type: "symbol", source: "omt", "source-layer": "transportation_name", minzoom: 14.5, filter: line, layout: { "symbol-placement": "line", "text-field": label, "text-font": ["Noto Sans Regular"], "text-size": 11.5 }, paint: { "text-color": c.ink, "text-halo-color": c.halo, "text-halo-width": 1.4 } },
        place("village", "village", 10.5, 12, "Noto Sans Regular"),
        place("suburb", "suburb", 11.5, 11.5, "Noto Sans Regular"),
        place("town", "town", 8.5, 13, "Noto Sans Regular"),
        place("city", "city", 7.5, ["interpolate", ["linear"], ["zoom"], 7.5, 13, 12, 18], "Noto Sans Bold"),
        { id: "walk-dots", type: "circle", source: "dots", maxzoom: 9, paint: { "circle-radius": 3.5, "circle-color": "#ffffff", "circle-stroke-color": c.routeCase, "circle-stroke-width": 1.5 } },
        {
          id: "stops", type: "symbol", source: "stops", minzoom: 6.2, maxzoom: 12.5,
          layout: { "text-field": ["get", "name"], "text-font": ["Noto Sans Bold"], "text-size": 11, "text-offset": [0, 0.9], "text-anchor": "top", "text-allow-overlap": false, "text-padding": 4 },
          paint: { "text-color": "#ffffff", "text-halo-color": "#5a3418", "text-halo-width": 2 }
        },
        { id: "stop-dots", type: "circle", source: "stops", minzoom: 5, maxzoom: 12.5, paint: { "circle-radius": 3.5, "circle-color": "#ffffff", "circle-stroke-color": "#5a3418", "circle-stroke-width": 2 } },
        {
          id: "county-names", type: "symbol", source: "names", minzoom: 3.6, maxzoom: 9.2,
          layout: {
            "text-field": ["get", "name"], "text-font": ["Noto Sans Bold"], "symbol-sort-key": ["get", "sort"], "text-max-width": 6, "text-padding": 3,
            "text-size": ["interpolate", ["linear"], ["zoom"], 3.6, 8.5, 5, 10, 8, 14], "text-letter-spacing": 0.03
          },
          paint: { "text-color": "#ffffff", "text-halo-color": "#12351f", "text-halo-width": 1.3 }
        }
      ]
    };
  }

  function padding() {
    return { top: 56, bottom: 36 + (S.pad || 0), left: 28, right: 28 };
  }
  var HOME = [[-10.7, 49.85], [1.85, 60.9]];

  function states() {
    if (!map || !map.getSource("counties")) return;
    map.removeFeatureState({ source: "counties" });
    S.walked.forEach(function (n) { map.setFeatureState({ source: "counties", id: n }, { walked: true }); });
    if (selected) map.setFeatureState({ source: "counties", id: selected }, { chosen: true });
  }

  function el(cls, text) {
    var d = document.createElement("div");
    d.className = cls;
    if (text) d.textContent = text;
    return d;
  }
  function pins() {
    markers.forEach(function (m) { m.remove(); });
    markers = [];
    S.routes.forEach(function (r) {
      r.stops.forEach(function (s) {
        if (!s.end) return;
        var sign = el("sign", s.name);
        sign.addEventListener("click", function (e) { e.stopPropagation(); send({ type: "stop", island: r.island, name: s.name }); });
        markers.push(new maplibregl.Marker({ element: sign, anchor: "bottom", offset: [0, -7] }).setLngLat([s.lng, s.lat]).addTo(map));
      });
      var pin = el("pin");
      pin.appendChild(el("pulse"));
      pin.appendChild(el("dot"));
      pin.addEventListener("click", function (e) { e.stopPropagation(); send({ type: "pin", island: r.island }); });
      markers.push(new maplibregl.Marker({ element: pin, anchor: "center" }).setLngLat(r.at).addTo(map));
    });
  }
  function far() {
    if (map) document.body.classList.toggle("near", map.getZoom() > 11.5);
  }

  function select(name, fit) {
    selected = name && bounds[name] ? name : null;
    states();
    if (selected && fit) {
      var b = bounds[selected];
      map.fitBounds([[b[0], b[1]], [b[2], b[3]]], { padding: padding(), maxZoom: 11, duration: 900 });
    }
  }

  function start() {
    document.body.className = S.scheme;
    try {
      map = new maplibregl.Map({
        container: "map", style: style(PAL[S.scheme]), bounds: HOME, fitBoundsOptions: { padding: padding() },
        minZoom: 3.2, maxZoom: 18, maxBounds: [[-26, 42], [16, 66]], attributionControl: false,
        dragRotate: false, pitchWithRotate: false, touchPitch: false, renderWorldCopies: false, fadeDuration: 150
      });
    } catch (e) {
      send({ type: "failed" });
      return;
    }
    map.touchZoomRotate.disableRotation();
    map.keyboard.disableRotation();
    map.addControl(new maplibregl.AttributionControl({
      compact: true,
      customAttribution: "County outlines: ONS and OSNI open data (OGL v3.0), Click That Hood"
    }), "top-left");
    map.on("load", function () {
      states();
      pins();
      far();
      // The credits open with a tap on the "i", so they never cover the map.
      var credit = document.querySelector(".maplibregl-ctrl-attrib");
      if (credit) { credit.classList.remove("maplibregl-compact-show"); credit.removeAttribute("open"); }
      send({ type: "ready" });
    });
    map.on("zoom", far);
    map.on("idle", function () { window.__idle = (window.__idle || 0) + 1; });
    map.on("movestart", function (e) { if (e.originalEvent) touched = true; });
    map.on("click", function (e) {
      var box = [[e.point.x - 10, e.point.y - 10], [e.point.x + 10, e.point.y + 10]];
      var f = map.queryRenderedFeatures(box, { layers: ["stops", "stop-dots", "walk-dots", "walks", "loops"] })[0];
      if (f && f.source === "stops") { send({ type: "stop", island: f.properties.island, name: f.properties.name }); return; }
      if (f) { send({ type: "walk", id: f.properties.id }); return; }
      var name = countyAt(e.lngLat.lng, e.lngLat.lat);
      touched = true;
      if (name) {
        select(name, map.getZoom() < 9);
        send({ type: "county", name: name });
      } else {
        select(null, false);
        send({ type: "clear" });
      }
    });
  }

  function update(next) {
    var scheme = S.scheme;
    var pad = S.pad;
    S = next;
    if (!map) { start(); return; }
    document.body.className = S.scheme;
    if (scheme !== S.scheme) {
      map.setStyle(style(PAL[S.scheme]));
    } else {
      map.getSource("routes").setData(routesFC());
      map.getSource("stops").setData(stopsFC());
      map.getSource("walks").setData(walksFC());
      map.getSource("loops").setData(loopsFC());
      map.getSource("dots").setData(dotsFC());
    }
    states();
    pins();
    far();
    // Until the map is moved by hand, keep both islands clear of the card as it settles.
    if (!touched && !selected && pad !== S.pad) map.fitBounds(HOME, { padding: padding(), duration: 0 });
  }

  window.__cmd = function (m) {
    if (!m || typeof m.type !== "string") return;
    if (m.type === "state") { update(m); return; }
    if (!map) return;
    touched = m.type !== "home";
    if (m.type === "select") select(m.county, m.fit);
    else if (m.type === "home") { select(null, false); map.fitBounds(HOME, { padding: padding(), duration: 900 }); }
    else if (m.type === "go") map.flyTo({ center: [m.lng, m.lat], zoom: Math.max(map.getZoom(), m.zoom), padding: padding() });
    else if (m.type === "walk") {
      var w = S.walks.filter(function (x) { return x.id === m.id; })[0];
      if (!w || !w.path.length) return;
      var b = [180, 90, -180, -90];
      w.path.forEach(function (p) {
        b[0] = Math.min(b[0], p[1]); b[1] = Math.min(b[1], p[0]); b[2] = Math.max(b[2], p[1]); b[3] = Math.max(b[3], p[0]);
      });
      map.fitBounds([[b[0], b[1]], [b[2], b[3]]], { padding: padding(), maxZoom: 16, duration: 1200 });
    } else if (m.type === "locate") {
      if (!me) {
        var d = el("me");
        d.appendChild(el("pulse"));
        d.appendChild(el("dot"));
        me = new maplibregl.Marker({ element: d, anchor: "center" });
      }
      me.setLngLat([m.lng, m.lat]).addTo(map);
      map.flyTo({ center: [m.lng, m.lat], zoom: Math.max(map.getZoom(), 14), padding: padding() });
    }
  };

  window.addEventListener("message", function (e) {
    if (window.ReactNativeWebView || e.source !== window.parent || typeof e.data !== "string") return;
    try { window.__cmd(JSON.parse(e.data)); } catch (err) {}
  });
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    e.preventDefault();
    send({ type: "link", url: a.href });
  }, true);

  send({ type: "hello" });
})();
`;

const STYLES = `
html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; }
body { background: #0b4f57; font-family: -apple-system, system-ui, "Segoe UI", Roboto, sans-serif; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; }
body.dark { background: #062a2f; }
.maplibregl-canvas { outline: none; }
.sign { background: #5a3418; color: #fff; font-size: 12px; font-weight: 700; letter-spacing: 0.02em; padding: 5px 9px; border-radius: 6px; box-shadow: inset 0 0 0 1.5px rgba(255,255,255,0.85), 0 0 0 2px #5a3418, 0 2px 6px rgba(0,0,0,0.35); white-space: nowrap; cursor: pointer; }
.sign::after { content: ""; position: absolute; left: 50%; bottom: -7px; width: 3px; height: 7px; margin-left: -1.5px; background: #5a3418; }
.pin, .me { width: 44px; height: 44px; cursor: pointer; }
.pin .dot, .me .dot { position: absolute; left: 50%; top: 50%; width: 16px; height: 16px; margin: -8px 0 0 -8px; border-radius: 50%; box-sizing: border-box; }
.pin .dot { background: #f6c61f; border: 2.5px solid #8a6500; box-shadow: 0 1px 4px rgba(0,0,0,0.4); }
.me .dot { background: #1d6b2a; border: 3px solid #fff; box-shadow: 0 1px 4px rgba(0,0,0,0.4); }
.pulse { position: absolute; left: 50%; top: 50%; width: 16px; height: 16px; margin: -8px 0 0 -8px; border-radius: 50%; animation: pulse 2.2s ease-out infinite; }
.pin .pulse { background: rgba(246,198,31,0.55); }
.me .pulse { background: rgba(29,107,42,0.4); }
@keyframes pulse { from { transform: scale(1); opacity: 0.9; } to { transform: scale(3); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .pulse { animation: none; transform: scale(1.9); opacity: 0.4; } }
body.near .sign, body.near .pin { display: none; }
.maplibregl-ctrl-attrib { font-size: 11px; }
`;

let page: string | null = null;

/** The whole page as one piece of HTML. Built once: it is about two megabytes. */
export function liveMapPage(): string {
  if (page) return page;
  const meta = new Map(COUNTIES.map((c) => [c.name, c]));
  const data = {
    proj: IRELAND_PROJECTION,
    counties: COUNTY_DETAIL.map((c) => {
      const m = meta.get(c.name);
      return { name: c.name, land: m?.land ?? "", label: m?.label ?? [0, 0], room: m?.room ?? 0, rings: c.rings };
    }),
  };
  // Nothing inside a script may read as the end of it.
  const safe = (s: string) => s.replace(/<\/(script)/gi, "<\\/$1").replace(/<!--/g, "<\\!--");
  page =
    '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">' +
    `<style>${MAPLIBRE_CSS}</style><style>${STYLES}</style></head><body><div id="map"></div>` +
    `<script>${safe(MAPLIBRE_JS)}</script>` +
    `<script>window.__DATA=${safe(JSON.stringify(data))};</script>` +
    `<script>${SCRIPT}</script></body></html>`;
  return page;
}
