// RideMap on Theya: the map with the ride sheet. Without a ride the sheet
// holds the request (the nodes inside) and welcomes a new rider; with one,
// the ride as it goes, its car on the map while it comes and drives.
import { cleanup, fireEvent } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderOnScreen, testItems, testRR, testScreen } from "@reasonr/vite/testing";
import type { Trip } from "../../../types/Booking";
import RideMap from "./RideMap";

// The map is MapLibre on WebGL: here it shows what it is given.
vi.mock("./mapview", () => ({
  RideMapView: (p: { car?: { lat: number; lon: number; heading: number }; pickup?: unknown }) => (
    <div data-testid="map" data-car={p.car ? "yes" : "no"} data-heading={p.car?.heading} data-pickup={p.pickup ? "yes" : "no"} />
  ),
}));

afterEach(cleanup);

const place = (label: string, lat: number, lon: number) => ({ label, lat, lon });

const trip = (t: Partial<Trip>): Trip => ({
  rideId: "r1", status: "booked", pickup: place("Texas Capitol", 30.27, -97.74), dropoff: place("Austin Airport", 30.19, -97.67),
  className: "Economy", fare: "27.96", payBy: "card", payment: "authorized", driver: "", car: "", plate: "", carFound: false, carLat: 0, carLon: 0, carHeading: 0,
  minutes: null, pickupAt: null, reason: "", alerts: false, signedUp: true, ...t,
});

const screens = { "Telephony.RiderCall": "Call", "Riders.RiderAccount": "Account" };
const show = (data: Trip | undefined, env = testScreen({ screens })) =>
  renderOnScreen(<RideMap data={data} loading={false} live={true} children={testItems({ request: <p>The request</p> })} actions={testItems({ cancel: <button>Cancel ride</button> })} rr={testRR()} />, env);

describe("RideMap", () => {
  it("without a ride the sheet holds the request", () => {
    const { getByText, queryByText } = show(trip({ rideId: null, status: null }));
    expect(getByText("The request")).toBeTruthy();
    expect(queryByText("Cancel ride")).toBeNull();
  });

  it("a new rider is welcomed and led to their profile", () => {
    const env = testScreen({ screens });
    const { getByText } = show(trip({ rideId: null, status: null, signedUp: false }), env);
    fireEvent.click(getByText("Add your name"));
    expect(env.navigated).toEqual([{ screen: "Riders.RiderAccount", params: {} }]);
  });

  it("a booked ride is finding its driver, with the class and the fare", () => {
    const { getByText, container } = show(trip({}));
    expect(getByText("Finding your driver")).toBeTruthy();
    expect(getByText("Economy · $27.96")).toBeTruthy();
    expect(container.querySelector('[data-rr="trip:booked"]')).toBeTruthy();
    expect(getByText("Cancel ride")).toBeTruthy();
  });

  it("the car coming: minutes, the driver, the plate, Call; the car on the map", () => {
    const { getByText, getByTestId } = show(trip({ status: "assigned", minutes: 4, driver: "17 Maria Lopez", car: "Toyota Camry", plate: "TX 4KP", carFound: true, carLat: 30.26, carLon: -97.73, carHeading: 135 }));
    expect(getByText("4 min away")).toBeTruthy();
    expect(getByText("Maria Lopez")).toBeTruthy();
    expect(getByText("TX 4KP")).toBeTruthy();
    expect(getByTestId("map").getAttribute("data-car")).toBe("yes");
    expect(getByTestId("map").getAttribute("data-heading")).toBe("135");
    expect(getByText("Call")).toBeTruthy();
  });

  it("Call opens the app's call screen", () => {
    const env = testScreen({ screens });
    const { getByText } = show(trip({ status: "arrived", driver: "Maria Lopez", car: "Toyota Camry", carFound: true }), env);
    expect(getByText("Your driver is here")).toBeTruthy();
    fireEvent.click(getByText("Call"));
    expect(env.navigated).toEqual([{ screen: "Telephony.RiderCall", params: {} }]);
  });

  it("the summary: the fare and how it was paid; no car on the map after the ride", () => {
    const { getByText, getByTestId } = show(trip({ status: "completed", carFound: true, carLat: 30.19, carLon: -97.67 }));
    expect(getByText("You've arrived")).toBeTruthy();
    expect(getByText("Charged to your card")).toBeTruthy();
    expect(getByTestId("map").getAttribute("data-car")).toBe("no");
  });

  it("a cancellation says why", () => {
    const { getByText } = show(trip({ status: "cancelled", reason: "No drivers nearby" }));
    expect(getByText("Ride cancelled")).toBeTruthy();
    expect(getByText("No drivers nearby")).toBeTruthy();
  });

  it("a ride without the Actions part in the layout still shows", () => {
    const { getByText } = renderOnScreen(<RideMap data={trip({})} loading={false} live={true} rr={testRR()} />, testScreen({ screens }));
    expect(getByText("Finding your driver")).toBeTruthy();
  });

  it("before the data comes it shows the request without failing", () => {
    const { getByText } = show(undefined);
    expect(getByText("The request")).toBeTruthy();
  });
});
