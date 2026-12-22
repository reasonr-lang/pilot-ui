// The map of PointInput on MapLibre GL: a click puts the marker, the marker
// drags; the value keeps its other fields and gets lat and lon. The tiles
// are the app's (ingress.ui.map), OpenStreetMap's by default.
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import { Space } from "antd";
import { useEffect, useRef, useState } from "react";
import { useScreen, type MapTiles } from "@reasonr/runtime";
import type { PointInputProps } from "../../types";

maplibregl.setWorkerUrl(workerUrl);

const osm: MapTiles = { tiles: "https://tile.openstreetmap.org/{z}/{x}/{y}.png", attribution: "© OpenStreetMap contributors" };

/** A point on the earth. */
export interface Point {
  lat: number;
  lon: number;
}

/** point is a value's point when its lat and lon are valid. */
export function point(v: unknown): Point | undefined {
  const p = (v ?? {}) as Record<string, unknown>;
  const num = (x: unknown) => (x === null || x === undefined || x === "" ? NaN : Number(x));
  const lat = num(p.lat), lon = num(p.lon);
  return Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? { lat, lon } : undefined;
}

/** moved is the value at a new point: six decimals of a degree, about ten centimeters. */
export function moved(v: unknown, lat: number, lon: number): Record<string, unknown> {
  const round = (x: number) => Math.round(x * 1e6) / 1e6;
  return { ...((v ?? {}) as Record<string, unknown>), lat: round(lat), lon: round(lon) };
}

export default function PointMap({ value, onChange, rr }: PointInputProps<unknown>) {
  const { manifest } = useScreen();
  const tiles = manifest?.map ?? osm;
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const marker = useRef<maplibregl.Marker | null>(null);
  const [ready, setReady] = useState(false);
  const at = point(value);
  const set = useRef((lat: number, lon: number) => onChange(moved(value, lat, lon)));
  set.current = (lat, lon) => onChange(moved(value, lat, lon));
  useEffect(() => {
    if (!box.current) return;
    const m = new maplibregl.Map({
      container: box.current,
      // The manifest's MapLibre style (the Fareline one) when it names one, else its raster tiles.
      style: tiles.style
        ? (matchMedia("(prefers-color-scheme: dark)").matches && tiles.styleDark) || tiles.style
        : { version: 8, sources: { tiles: { type: "raster", tiles: [tiles.tiles ?? osm.tiles!], tileSize: 256, attribution: tiles.attribution } },
          layers: [{ id: "tiles", type: "raster", source: "tiles" }] },
      center: at ? [at.lon, at.lat] : [0, 20],
      zoom: at ? 11 : 1,
    });
    m.on("click", (e) => set.current(e.lngLat.lat, e.lngLat.lng));
    m.on("load", () => setReady(true));
    map.current = m;
    return () => {
      m.remove();
      map.current = null;
      marker.current = null;
      setReady(false);
    };
  }, [tiles.tiles, tiles.attribution, tiles.style, tiles.styleDark]);
  useEffect(() => {
    const m = map.current;
    if (!m || !ready) return;
    if (!at) {
      marker.current?.remove();
      marker.current = null;
      return;
    }
    if (!marker.current) {
      const mk = new maplibregl.Marker({ draggable: true }).setLngLat([at.lon, at.lat]).addTo(m);
      mk.on("dragend", () => {
        const p = mk.getLngLat();
        set.current(p.lat, p.lng);
      });
      marker.current = mk;
      if (!m.getBounds().contains([at.lon, at.lat])) m.jumpTo({ center: [at.lon, at.lat], zoom: Math.max(m.getZoom(), 11) });
    } else marker.current.setLngLat([at.lon, at.lat]);
  }, [at?.lat, at?.lon, ready]);
  return (
    <Space {...rr.root} direction="vertical" style={{ width: "100%" }}>
      <div ref={box} style={{ height: 280, width: "100%", minWidth: 280, borderRadius: 8, overflow: "hidden" }} role="region" aria-label="point" />
      <span data-rr-point>{at ? `${at.lat}, ${at.lon}` : "—"}</span>
    </Space>
  );
}
