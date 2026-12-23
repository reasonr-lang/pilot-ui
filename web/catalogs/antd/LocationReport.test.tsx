// Fareline's LocationReport: the device's position for the command.
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { primitives as std } from "@reasonr/std-ui";
import own from "virtual:reasonr/primitives";
import type { RR } from "@reasonr/runtime";
import LocationReport from "./LocationReport";

const rr: RR = { root: { "data-rr": "x" }, submit: { "data-rr": "s" }, open: {}, more: {}, input: () => ({}), result: () => ({}), item: () => ({}), holds: () => ({}), calls: () => ({}) };

function props(over: Record<string, unknown> = {}) {
  return { submit: vi.fn().mockResolvedValue(true), busy: false, errors: [], errorNames: [], values: {}, setValue: vi.fn(), caption: "My position", children: [], rr, ...over };
}

function geolocation() {
  let report: (p: { coords: { latitude: number; longitude: number } }) => void = () => {};
  const g = { watchPosition: vi.fn((f) => ((report = f), 7)), clearWatch: vi.fn() };
  Object.defineProperty(navigator, "geolocation", { value: g, configurable: true });
  return { g, report: (lat: number, lon: number) => report({ coords: { latitude: lat, longitude: lon } }) };
}

afterEach(() => {
  delete (window as { __reasonr?: unknown }).__reasonr;
});

describe("Fareline LocationReport", () => {
  it("is the platform's primitive", () => {
    expect(std.LocationReport).toBeUndefined();
    expect({ ...std, ...own }.LocationReport).toBe(LocationReport);
  });

  it("reports the browser's position as it moves, at most every half a minute", async () => {
    const { g, report } = geolocation();
    const p = props();
    const { unmount } = render(<LocationReport {...p} />);
    act(() => report(41.88, -87.63));
    expect(p.setValue).toHaveBeenCalledWith("atLat", 41.88);
    expect(p.setValue).toHaveBeenCalledWith("atLon", -87.63);
    expect(p.submit).toHaveBeenCalledTimes(1);
    act(() => report(41.89, -87.62));
    expect(p.submit).toHaveBeenCalledTimes(1);
    unmount();
    expect(g.clearWatch).toHaveBeenCalledWith(7);
  });

  it("waits while a UI test drives the app; the driver reports by the button", () => {
    const { g } = geolocation();
    (window as { __reasonr?: unknown }).__reasonr = { inputs: {}, driven: true };
    const p = props();
    render(<LocationReport {...p} />);
    expect(g.watchPosition).not.toHaveBeenCalled();
    act(() => screen.getByText("Report now").click());
    expect(p.submit).toHaveBeenCalled();
  });
});
