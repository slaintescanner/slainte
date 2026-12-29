import { COUNTIES, IRELAND_PROJECTION } from "./ireland-data";
import { COUNTY_DETAIL } from "./ireland-detail";
import { MAPLIBRE_CSS, MAPLIBRE_JS } from "./maplibre-source";

/**
 * The walking section's one map: a page that carries its own map engine (MapLibre), the county outlines
 * and Sláinte's map style (cream streets, muted green land, blue water), and draws OpenFreeMap's street
 * data under them. The overview, a recording, a finished walk and a saved walk all use it. The phone shows it in a
 * web view and Quick view in a frame; both talk to it with the messages below.
 */

export type MapState = {
  scheme: "light" | "dark";
  /** Counties walked in. */
  walked: string[];
  /** Saved walks, each path a list of [lat, lng]. */
  walks: { id: string; loop: boolean; path: number[][] }[];
  /** How much of the bottom of the map the screen's card covers. */
  pad: number;
  /** Which island the whole-map view shows. */
  region?: "ireland" | "britain";
  /** False on a map that only shows one walk: counties and saved walks take no taps there. */
  tap?: boolean;
  /** False hides the county shading and outlines. */
  counties?: boolean;
  /** The walk being recorded or shown on its own: one list of [lat, lng] per stretch between pauses. */
  live?: number[][][];
  /** Whether that walk closed a loop. */
  liveLoop?: boolean;
  /** Where the phone is, as [lat, lng]. */
  me?: number[] | null;
  /** Keep the map centred on `me` as it moves. */
  follow?: boolean;
  /** Change this number to frame the whole of `live`, or every saved walk when `live` is empty. */
  frame?: number;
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
  | { type: "clear" }
  /** The person moved the map by hand. */
  | { type: "moved" }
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
      sea: "#8ecdf0", land: "#e3efd3", unwalked: "#dfead0", walked: "#c9e4ab", wood: "#c2dda6", grass: "#d2e7b9", sand: "#f3ecc9",
      building: "#ece6d6", road: "#fffaf0", roadCase: "#d6d0b9", major: "#fff1c9", majorCase: "#ddcb94", path: "#a59a78", rail: "#c5c6b4",
      border: "#9dbb86", ink: "#164b36", halo: "#ffffff", seaInk: "#2f7aa3", walk: "#79d32f", walkCase: "#2f7d1f", loop: "#1d6b2a", chosen: "#164b36"
    },
    dark: {
      sea: "#102b3b", land: "#1b221c", unwalked: "#1f2820", walked: "#2c3d27", wood: "#223320", grass: "#243821", sand: "#2c2a1f",
      building: "#2a2f2a", road: "#565a4a", roadCase: "#131713", major: "#6c6a4e", majorCase: "#131713", path: "#8a8266", rail: "#3b413b",
      border: "#4c6143", ink: "#e8efdc", halo: "#10160f", seaInk: "#8fbdd6", walk: "#79d32f", walkCase: "#0c120c", loop: "#4fae5c", chosen: "#e8efdc"
    }
  };

  var S = { scheme: "light", walked: [], walks: [], pad: 0 };
  var selected = null;
  var map = null;
  var me = null;
  var framed;
  // Whether the person has moved the map themselves yet.
  var touched = false;

  function lngLat(path) {
    return path.map(function (p) { return [p[1], p[0]]; });
  }
  function walksFC() {
    return fc(S.walks.filter(function (w) { return w.path.length > 1; }).map(function (w) {
      return { type: "Feature", properties: { id: w.id, loop: !!w.loop }, geometry: { type: "LineString", coordinates: lngLat(w.path) } };
    }));
  }
  function loopsFC() {
    var out = S.walks.filter(function (w) { return w.loop && w.path.length > 2; }).map(function (w) {
      var ring = lngLat(w.path);
      ring.push(ring[0]);
      return { type: "Feature", properties: { id: w.id }, geometry: { type: "Polygon", coordinates: [ring] } };
    });
    if (S.liveLoop) {
      var all = [];
      (S.live || []).forEach(function (part) { all = all.concat(lngLat(part)); });
      if (all.length > 2) { all.push(all[0]); out.push({ type: "Feature", properties: { id: "" }, geometry: { type: "Polygon", coordinates: [all] } }); }
    }
    return fc(out);
  }
  function dotsFC() {
    return fc(S.walks.filter(function (w) { return w.path.length > 0; }).map(function (w) {
      return { type: "Feature", properties: { id: w.id }, geometry: { type: "Point", coordinates: [w.path[0][1], w.path[0][0]] } };
    }));
  }
  function liveFC() {
    return fc((S.live || []).filter(function (part) { return part.length > 1; }).map(function (part) {
      return { type: "Feature", properties: { loop: !!S.liveLoop }, geometry: { type: "LineString", coordinates: lngLat(part) } };
    }));
  }
  function endsFC() {
    var parts = (S.live || []).filter(function (part) { return part.length > 0; });
    if (!parts.length) return fc([]);
    var first = parts[0][0];
    var lastPart = parts[parts.length - 1];
    var last = lastPart[lastPart.length - 1];
    var out = [{ type: "Feature", properties: { kind: "start" }, geometry: { type: "Point", coordinates: [first[1], first[0]] } }];
    if (!S.me && parts[0].length > 1) out.push({ type: "Feature", properties: { kind: "finish" }, geometry: { type: "Point", coordinates: [last[1], last[0]] } });
    return fc(out);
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
  var isLoop = ["boolean", ["get", "loop"], false];

  function style(c) {
    var round = { "line-cap": "round", "line-join": "round" };
    var shown = S.counties === false ? "none" : "visible";
    function place(id, kind, minzoom, size, font) {
      return {
        id: id, type: "symbol", source: "omt", "source-layer": "place", minzoom: minzoom, filter: ["==", ["get", "class"], kind],
        layout: { "text-field": label, "text-font": [font], "text-size": size, "text-max-width": 8, "text-padding": 6 },
        paint: { "text-color": c.ink, "text-halo-color": c.halo, "text-halo-width": 1.6 }
      };
    }
    return {
      version: 8,
      glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
      sources: {
        omt: { type: "vector", url: "https://tiles.openfreemap.org/planet" },
        counties: { type: "geojson", data: COUNTIES_FC, promoteId: "name", tolerance: 0.3, buffer: 32 },
        names: { type: "geojson", data: NAMES_FC },
        walks: { type: "geojson", data: walksFC() },
        loops: { type: "geojson", data: loopsFC() },
        dots: { type: "geojson", data: dotsFC() },
        live: { type: "geojson", data: liveFC() },
        ends: { type: "geojson", data: endsFC() }
      },
      layers: [
        { id: "land", type: "background", paint: { "background-color": c.land } },
        {
          id: "counties", type: "fill", source: "counties", layout: { visibility: shown },
          paint: {
            "fill-color": ["case", isWalked, c.walked, c.unwalked],
            "fill-opacity": ["interpolate", ["linear"], ["zoom"], 8.5, 1, 11, ["case", isWalked, 0.6, 0.5], 13.5, 0]
          }
        },
        { id: "sand", type: "fill", source: "omt", "source-layer": "landcover", minzoom: 9, filter: ["all", poly, ["==", ["get", "class"], "sand"]], paint: { "fill-color": c.sand, "fill-opacity": 0.8 } },
        { id: "grass", type: "fill", source: "omt", "source-layer": "landcover", minzoom: 10, filter: ["all", poly, ["==", ["get", "class"], "grass"]], paint: { "fill-color": c.grass, "fill-opacity": 0.6 } },
        { id: "wood", type: "fill", source: "omt", "source-layer": "landcover", minzoom: 9, filter: ["all", poly, ["==", ["get", "class"], "wood"]], paint: { "fill-color": c.wood, "fill-opacity": ["interpolate", ["linear"], ["zoom"], 9, 0.3, 12, 0.7] } },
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
        { id: "borders", type: "line", source: "counties", layout: { "line-join": "round", visibility: shown }, paint: { "line-color": c.border, "line-opacity": 0.9, "line-width": ["interpolate", ["linear"], ["zoom"], 4, 0.4, 7, 0.9, 12, 1.8] } },
        { id: "chosen", type: "line", source: "counties", layout: { "line-join": "round", visibility: shown }, paint: { "line-color": c.chosen, "line-width": 2.5, "line-opacity": ["case", isChosen, 1, 0] } },
        { id: "loops", type: "fill", source: "loops", paint: { "fill-color": c.loop, "fill-opacity": 0.26 } },
        // The ground either side of a walked path: the green corridor a walk leaves behind.
        { id: "walks-corridor", type: "line", source: "walks", minzoom: 10, layout: round, paint: { "line-color": ["case", isLoop, c.loop, c.walk], "line-opacity": 0.22, "line-width": z([10, 6, 14, 16, 18, 34]) } },
        { id: "walks-case", type: "line", source: "walks", minzoom: 8, layout: round, paint: { "line-color": c.walkCase, "line-opacity": ["case", isLoop, 0, 0.9], "line-width": z([8, 2.5, 14, 6, 18, 9]) } },
        { id: "walks", type: "line", source: "walks", minzoom: 8, layout: round, paint: { "line-color": ["case", isLoop, c.loop, c.walk], "line-width": z([8, 1.5, 14, 4, 18, 6]) } },
        { id: "live-corridor", type: "line", source: "live", layout: round, paint: { "line-color": ["case", isLoop, c.loop, c.walk], "line-opacity": 0.24, "line-width": z([10, 8, 14, 18, 18, 36]) } },
        { id: "live-case", type: "line", source: "live", layout: round, paint: { "line-color": c.walkCase, "line-opacity": ["case", isLoop, 0, 0.9], "line-width": z([8, 4, 14, 8, 18, 11]) } },
        { id: "live", type: "line", source: "live", layout: round, paint: { "line-color": ["case", isLoop, c.loop, c.walk], "line-width": z([8, 2.5, 14, 5, 18, 7]) } },
        { id: "ends", type: "circle", source: "ends", paint: { "circle-radius": 6, "circle-color": ["match", ["get", "kind"], "start", "#ffffff", c.ink], "circle-stroke-color": ["match", ["get", "kind"], "start", c.loop, "#ffffff"], "circle-stroke-width": 3 } },
        { id: "water-name", type: "symbol", source: "omt", "source-layer": "water_name", minzoom: 7, layout: { "text-field": label, "text-font": ["Noto Sans Italic"], "text-size": 12, "text-max-width": 6, "text-letter-spacing": 0.12 }, paint: { "text-color": c.seaInk, "text-halo-color": c.sea, "text-halo-width": 1 } },
        { id: "road-name", type: "symbol", source: "omt", "source-layer": "transportation_name", minzoom: 14.5, filter: line, layout: { "symbol-placement": "line", "text-field": label, "text-font": ["Noto Sans Regular"], "text-size": 11.5 }, paint: { "text-color": c.ink, "text-halo-color": c.halo, "text-halo-width": 1.4 } },
        place("village", "village", 10.5, 12, "Noto Sans Regular"),
        place("suburb", "suburb", 11.5, 11.5, "Noto Sans Regular"),
        place("town", "town", 8, 13, "Noto Sans Regular"),
        place("city", "city", 5, ["interpolate", ["linear"], ["zoom"], 5, 12, 12, 18], "Noto Sans Bold"),
        { id: "walk-dots", type: "circle", source: "dots", maxzoom: 8, paint: { "circle-radius": 4, "circle-color": c.walk, "circle-stroke-color": c.walkCase, "circle-stroke-width": 1.5 } },
        {
          id: "county-names", type: "symbol", source: "names", minzoom: 6.4, maxzoom: 9.2,
          layout: {
            visibility: shown, "text-field": ["get", "name"], "text-font": ["Noto Sans Regular"], "symbol-sort-key": ["get", "sort"], "text-max-width": 6, "text-padding": 3,
            "text-size": ["interpolate", ["linear"], ["zoom"], 6.4, 10.5, 8, 13], "text-letter-spacing": 0.06
          },
          paint: { "text-color": c.ink, "text-opacity": 0.75, "text-halo-color": c.halo, "text-halo-width": 1.3 }
        }
      ]
    };
  }

  function padding() {
    return { top: 28, bottom: 28 + (S.pad || 0), left: 28, right: 28 };
  }
  var REGIONS = { ireland: [[-10.75, 51.35], [-5.35, 55.45]], britain: [[-8.7, 49.8], [1.9, 60.9]] };
  function homeBounds() {
    return REGIONS[S.region === "britain" ? "britain" : "ireland"];
  }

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
  function mark(lng, lat) {
    if (!me) {
      var d = el("me");
      d.appendChild(el("pulse"));
      d.appendChild(el("dot"));
      me = new maplibregl.Marker({ element: d, anchor: "center" });
    }
    me.setLngLat([lng, lat]).addTo(map);
  }
  function showMe() {
    if (!map) return;
    if (S.me && S.me.length === 2) {
      mark(S.me[1], S.me[0]);
      if (S.follow) map.easeTo({ center: [S.me[1], S.me[0]], zoom: Math.max(map.getZoom(), 15.5), padding: padding(), duration: 700 });
    } else if (S.me === null && me) me.remove();
  }
  function frame() {
    if (!map || S.frame === undefined || S.frame === framed) return;
    var b = [180, 90, -180, -90];
    var any = false;
    (S.live || []).forEach(function (part) {
      part.forEach(function (p) {
        any = true;
        b[0] = Math.min(b[0], p[1]); b[1] = Math.min(b[1], p[0]); b[2] = Math.max(b[2], p[1]); b[3] = Math.max(b[3], p[0]);
      });
    });
    // With no walk of its own to frame, the map frames every saved walk it was given.
    if (!any) S.walks.forEach(function (w) {
      w.path.forEach(function (p) {
        any = true;
        b[0] = Math.min(b[0], p[1]); b[1] = Math.min(b[1], p[0]); b[2] = Math.max(b[2], p[1]); b[3] = Math.max(b[3], p[0]);
      });
    });
    framed = S.frame;
    if (!any) { map.fitBounds(homeBounds(), { padding: padding(), duration: 0 }); return; }
    map.fitBounds([[b[0], b[1]], [b[2], b[3]]], { padding: padding(), maxZoom: 16.5, duration: 0 });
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
        container: "map", style: style(PAL[S.scheme]), bounds: homeBounds(), fitBoundsOptions: { padding: padding() },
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
    }), S.tap === false ? "bottom-left" : "top-left");
    map.on("load", function () {
      states();
      frame();
      showMe();
      send({ type: "ready" });
    });
    // The credits open with a tap on the "i", so they never cover the map. The map opens them
    // itself whenever its sources report in, so they are folded away until the person opens them.
    var creditOpened = false;
    map.getContainer().addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest(".maplibregl-ctrl-attrib-button")) creditOpened = true;
    }, true);
    map.on("idle", function () {
      window.__idle = (window.__idle || 0) + 1;
      var credit = document.querySelector(".maplibregl-ctrl-attrib");
      if (credit && !creditOpened) { credit.classList.remove("maplibregl-compact-show"); credit.removeAttribute("open"); }
    });
    map.on("movestart", function (e) { if (e.originalEvent) { touched = true; send({ type: "moved" }); } });
    map.on("click", function (e) {
      if (S.tap === false) return;
      var box = [[e.point.x - 10, e.point.y - 10], [e.point.x + 10, e.point.y + 10]];
      var f = map.queryRenderedFeatures(box, { layers: ["walk-dots", "walks", "loops"] })[0];
      if (f && f.properties.id) { send({ type: "walk", id: f.properties.id }); return; }
      var name = S.counties === false ? null : countyAt(e.lngLat.lng, e.lngLat.lat);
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
    var before = S;
    S = next;
    if (!map) { start(); return; }
    document.body.className = S.scheme;
    if (before.scheme !== S.scheme || (before.counties === false) !== (S.counties === false)) {
      map.setStyle(style(PAL[S.scheme]));
    } else {
      map.getSource("walks").setData(walksFC());
      map.getSource("loops").setData(loopsFC());
      map.getSource("dots").setData(dotsFC());
      map.getSource("live").setData(liveFC());
      map.getSource("ends").setData(endsFC());
    }
    states();
    frame();
    showMe();
    // Until the map is moved by hand, keep the island clear of the card as it settles, and follow a change of island.
    if (before.region !== S.region) { touched = false; select(null, false); map.fitBounds(homeBounds(), { padding: padding(), duration: 700 }); }
    else if (!touched && !selected && S.frame === undefined && !S.follow && before.pad !== S.pad) map.fitBounds(homeBounds(), { padding: padding(), duration: 0 });
  }

  window.__cmd = function (m) {
    if (!m || typeof m.type !== "string") return;
    if (m.type === "state") { update(m); return; }
    if (!map) return;
    touched = m.type !== "home";
    if (m.type === "select") select(m.county, m.fit);
    else if (m.type === "home") { select(null, false); map.fitBounds(homeBounds(), { padding: padding(), duration: 900 }); }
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
      mark(m.lng, m.lat);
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
body { background: #8ecdf0; font-family: -apple-system, system-ui, "Segoe UI", Roboto, sans-serif; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; }
body.dark { background: #102b3b; }
.maplibregl-canvas { outline: none; }
.me { width: 44px; height: 44px; }
.me .dot { position: absolute; left: 50%; top: 50%; width: 18px; height: 18px; margin: -9px 0 0 -9px; border-radius: 50%; box-sizing: border-box; background: #79d32f; border: 3px solid #fff; box-shadow: 0 1px 4px rgba(0,0,0,0.4); }
.pulse { position: absolute; left: 50%; top: 50%; width: 18px; height: 18px; margin: -9px 0 0 -9px; border-radius: 50%; background: rgba(121,211,47,0.45); animation: pulse 2.2s ease-out infinite; }
@keyframes pulse { from { transform: scale(1); opacity: 0.9; } to { transform: scale(3); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .pulse { animation: none; transform: scale(1.9); opacity: 0.4; } }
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
