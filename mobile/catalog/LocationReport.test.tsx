// Fareline's LocationReport on the phone: the position the location task
// gets fills the command and reports it, at most every half a minute; while
// a UI test drives the app the phone's own reports wait.
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { mobileHost, type RR } from "@reasonr/mobile";

jest.mock("expo-task-manager", () => ({ isTaskDefined: () => false, defineTask: jest.fn() }));
jest.mock("expo-location", () => ({
  Accuracy: { Balanced: 3 },
  requestForegroundPermissionsAsync: jest.fn().mockResolvedValue({ status: "granted" }),
  requestBackgroundPermissionsAsync: jest.fn().mockResolvedValue({ status: "granted" }),
  startLocationUpdatesAsync: jest.fn().mockResolvedValue(undefined),
  stopLocationUpdatesAsync: jest.fn().mockResolvedValue(undefined),
}));

import * as Location from "expo-location";
import LocationReport, { located, task } from "./LocationReport";

const l = (s: string) => mobileHost.label(s);
const rr: RR = { root: l("x"), submit: l("submit:x"), open: l("o"), more: l("m"), input: l, result: () => l("r"), item: () => l("i"), holds: () => l("h"), calls: () => l("c") };

function props() {
  return { submit: jest.fn().mockResolvedValue(true), busy: false, errors: [], errorNames: [], values: {}, setValue: jest.fn(), caption: "My position", children: [], rr };
}

const at = (lat: number, lon: number) => ({ data: { locations: [{ coords: { latitude: lat, longitude: lon } }] } });

afterEach(() => {
  delete (globalThis as { __reasonr?: unknown }).__reasonr;
});

describe("LocationReport", () => {
  it("reports the position of the location task, every half a minute at most, in the background too", async () => {
    const p = props();
    const { unmount } = await render(<LocationReport {...p} />);
    await waitFor(() => expect(Location.startLocationUpdatesAsync).toHaveBeenCalledWith(task, expect.objectContaining({ timeInterval: 30_000, foregroundService: expect.anything() })));
    located(at(41.88, -87.63));
    await waitFor(() => expect(p.submit).toHaveBeenCalledTimes(1));
    expect(p.setValue).toHaveBeenCalledWith("atLat", 41.88);
    expect(p.setValue).toHaveBeenCalledWith("atLon", -87.63);
    located(at(41.89, -87.62));
    expect(p.setValue).toHaveBeenCalledTimes(2);
    unmount();
    await waitFor(() => expect(Location.stopLocationUpdatesAsync).toHaveBeenCalledWith(task));
  });

  it("waits while a UI test drives the app; the driver reports by the button", async () => {
    (Location.startLocationUpdatesAsync as jest.Mock).mockClear();
    (globalThis as { __reasonr?: unknown }).__reasonr = { inputs: {}, driven: true };
    const p = props();
    await render(<LocationReport {...p} />);
    expect(Location.startLocationUpdatesAsync).not.toHaveBeenCalled();
    located(at(1, 1));
    expect(p.setValue).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("submit:x"));
    expect(p.submit).toHaveBeenCalled();
  });
});
