// The Fareline map style for MapLibre, the web's (web/lib/mapstyle.ts) for
// MapLibre React Native — keep the two the same: the vector tiles of OpenFreeMap
// (OpenMapTiles schema, no key) in the Fareline theme's monochrome — near
// white land and white streets with gray casings in light, near black land
// and graphite streets in dark. Water and parks keep a whisper of hue so the
// city reads at a glance; color is left for the ride's pins, route and car.
import type { StyleSpecification } from "@maplibre/maplibre-gl-style-spec";

/** The palette of a mode. */
interface Palette {
  land: string;
  water: string;
  park: string;
  building: string;
  minor: string;
  major: string;
  motorway: string;
  casing: string;
  rail: string;
  label: string;
  labelHalo: string;
  place: string;
}

const light: Palette = {
  land: "#f2f3f5",
  water: "#cfd8e2",
  park: "#e1e8df",
  building: "#e6e8ec",
  minor: "#ffffff",
  major: "#ffffff",
  motorway: "#ffffff",
  casing: "#d5d8de",
  rail: "#c8ccd3",
  label: "#5c636e",
  labelHalo: "#f2f3f5",
  place: "#2b2f36",
};

const dark: Palette = {
  land: "#16181b",
  water: "#0d1a26",
  park: "#18211a",
  building: "#1f2226",
  minor: "#2a2d33",
  major: "#363a41",
  motorway: "#454a52",
  casing: "#16181b",
  rail: "#2f3338",
  label: "#9aa1ab",
  labelHalo: "#16181b",
  place: "#e3e5e8",
};

/** The tile source and the glyphs of OpenFreeMap. */
export const openFreeMap = {
  tiles: "https://tiles.openfreemap.org/planet",
  glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
  attribution: '<a href="https://openfreemap.org">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/">OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
};

const road = (classes: string[]) => ["all", ["==", ["geometry-type"], "LineString"], ["match", ["get", "class"], classes, true, false]] as const;

/** The Fareline style in a mode. */
export function farelineStyle(mode: "light" | "dark"): StyleSpecification {
  const c = mode === "dark" ? dark : light;
  const width = (base: number) => ["interpolate", ["exponential", 1.5], ["zoom"], 10, base * 0.4, 14, base * 2, 18, base * 10];
  return {
    version: 8,
    name: `Fareline ${mode}`,
    glyphs: openFreeMap.glyphs,
    sources: {
      omt: { type: "vector", url: openFreeMap.tiles, attribution: openFreeMap.attribution },
    },
    layers: [
      { id: "land", type: "background", paint: { "background-color": c.land } },
      { id: "park", type: "fill", source: "omt", "source-layer": "park", paint: { "fill-color": c.park } },
      {
        id: "landcover-green",
        type: "fill",
        source: "omt",
        "source-layer": "landcover",
        filter: ["match", ["get", "class"], ["grass", "wood", "farmland"], true, false],
        paint: { "fill-color": c.park, "fill-opacity": 0.6 },
      },
      { id: "water", type: "fill", source: "omt", "source-layer": "water", paint: { "fill-color": c.water } },
      { id: "waterway", type: "line", source: "omt", "source-layer": "waterway", paint: { "line-color": c.water, "line-width": 1.2 } },
      {
        id: "building",
        type: "fill",
        source: "omt",
        "source-layer": "building",
        minzoom: 14,
        paint: { "fill-color": c.building, "fill-outline-color": c.casing },
      },
      {
        id: "aeroway",
        type: "line",
        source: "omt",
        "source-layer": "aeroway",
        filter: ["match", ["get", "class"], ["runway", "taxiway"], true, false],
        paint: { "line-color": c.casing, "line-width": ["interpolate", ["linear"], ["zoom"], 11, 2, 15, 20] },
      },
      {
        id: "road-casing",
        type: "line",
        source: "omt",
        "source-layer": "transportation",
        filter: road(["motorway", "trunk", "primary", "secondary", "tertiary"]) as never,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": c.casing, "line-width": width(1.6) as never },
      },
      {
        id: "road-minor",
        type: "line",
        source: "omt",
        "source-layer": "transportation",
        minzoom: 12,
        filter: road(["minor", "service", "track"]) as never,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": c.minor, "line-width": width(0.8) as never },
      },
      {
        id: "road-major",
        type: "line",
        source: "omt",
        "source-layer": "transportation",
        filter: road(["primary", "secondary", "tertiary", "trunk"]) as never,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": c.major, "line-width": width(1.2) as never },
      },
      {
        id: "road-motorway",
        type: "line",
        source: "omt",
        "source-layer": "transportation",
        filter: road(["motorway"]) as never,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": c.motorway, "line-width": width(1.6) as never },
      },
      {
        id: "rail",
        type: "line",
        source: "omt",
        "source-layer": "transportation",
        filter: road(["rail", "transit"]) as never,
        paint: { "line-color": c.rail, "line-width": 1, "line-dasharray": [3, 3] },
      },
      {
        id: "road-label",
        type: "symbol",
        source: "omt",
        "source-layer": "transportation_name",
        minzoom: 13,
        layout: {
          "symbol-placement": "line",
          "text-field": ["coalesce", ["get", "name:en"], ["get", "name"]],
          "text-font": ["Noto Sans Regular"],
          "text-size": 11,
        },
        paint: { "text-color": c.label, "text-halo-color": c.labelHalo, "text-halo-width": 1.5 },
      },
      {
        id: "water-label",
        type: "symbol",
        source: "omt",
        "source-layer": "water_name",
        layout: { "text-field": ["coalesce", ["get", "name:en"], ["get", "name"]], "text-font": ["Noto Sans Italic"], "text-size": 12 },
        paint: { "text-color": c.label, "text-halo-color": c.labelHalo, "text-halo-width": 1 },
      },
      {
        id: "place-label",
        type: "symbol",
        source: "omt",
        "source-layer": "place",
        filter: ["match", ["get", "class"], ["city", "town", "suburb", "neighbourhood"], true, false],
        layout: {
          "text-field": ["coalesce", ["get", "name:en"], ["get", "name"]],
          "text-font": ["Noto Sans Bold"],
          "text-size": ["match", ["get", "class"], "city", 15, "town", 13, 12],
          "text-transform": ["match", ["get", "class"], ["suburb", "neighbourhood"], "uppercase", "none"],
          "text-letter-spacing": ["match", ["get", "class"], ["suburb", "neighbourhood"], 0.08, 0],
        },
        paint: { "text-color": c.place, "text-halo-color": c.labelHalo, "text-halo-width": 1.5 },
      },
    ],
  };
}
