// Fareline's PointInput: the platform's own primitive, a point on the map.
import { render, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("maplibre-gl", () => {
  class Map {
    on() {}
    remove() {}
  }
  return { Map, Marker: class {}, setWorkerUrl: () => {} };
});
vi.mock("maplibre-gl/dist/maplibre-gl.css", () => ({}));
vi.mock("maplibre-gl/dist/maplibre-gl-worker.mjs?url", () => ({ default: "/worker.mjs" }));

import { primitives as std } from "@reasonr/std-ui";
import own from "virtual:reasonr/primitives";
import { ScreenContext, type RR, type ScreenEnv } from "@reasonr/runtime";
import PointInput from "./PointInput";
import { moved, point } from "./pointMap";

const rr: RR = { root: { "data-rr": "x" }, submit: {}, open: {}, more: {}, input: () => ({}), result: () => ({}), item: () => ({}), holds: () => ({}), calls: () => ({}) };

describe("Fareline PointInput", () => {
  it("is the platform's primitive, not the catalog's", () => {
    expect(std.PointInput).toBeUndefined();
    expect({ ...std, ...own }.PointInput).toBe(PointInput);
  });

  it("a point needs a valid lat and lon", () => {
    expect(point({ lat: 30.2672, lon: -97.7431 })).toEqual({ lat: 30.2672, lon: -97.7431 });
    expect(point({ lat: 91, lon: 0 })).toBeUndefined();
    expect(point({ lat: 1 })).toBeUndefined();
    expect(point(undefined)).toBeUndefined();
  });

  it("a moved point keeps six decimals and the value's other fields", () => {
    expect(moved({ lat: 1, lon: 2, label: "here" }, 30.26720049, -97.74310051)).toEqual({ lat: 30.2672, lon: -97.743101, label: "here" });
    expect(moved(undefined, 1, 2)).toEqual({ lat: 1, lon: 2 });
  });

  it("shows the chosen point", async () => {
    const env = { manifest: { lang: "en" }, view: { screen: "S" }, registry: {}, params: {}, states: {} } as unknown as ScreenEnv;
    const { container } = render(
      <ScreenContext.Provider value={env}>
        <PointInput value={{ lat: 30.2672, lon: -97.7431 }} onChange={() => {}} rr={rr} />
      </ScreenContext.Provider>,
    );
    await waitFor(() => expect(container.querySelector("[data-rr-point]")?.textContent).toBe("30.2672, -97.7431"));
  });
});
