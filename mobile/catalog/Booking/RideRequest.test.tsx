// A ride's request in steps: "Where to?", the addresses, then the ride
// with its button; a form filled from outside shows its ride step.
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Text } from "react-native";

jest.mock("expo-location", () => ({ Accuracy: { Balanced: 3 }, requestForegroundPermissionsAsync: jest.fn().mockResolvedValue({ status: "denied" }) }));

import RideRequest from "./RideRequest";
import { RideContext, type RideCtx } from "./ride";
import { rr } from "../helpers";

const field = (name: string) => ({ key: name, field: name, label: name, node: <Text>{"input " + name}</Text> });

function props(values: Record<string, unknown>) {
  return {
    submit: jest.fn().mockResolvedValue(true), busy: false, errors: [] as string[], errorNames: [] as string[], values, setValue: jest.fn(),
    places: jest.fn().mockResolvedValue([{ label: "Capitol", lat: 30.27, lon: -97.74 }]), placeAt: jest.fn().mockResolvedValue([]),
    children: ["pickupAddress", "dropoffAddress", "vehicleClass", "paidBy", "promoCode"].map(field), rr: rr("R.Request"),
  };
}

const ctx = (over: Partial<RideCtx> = {}): RideCtx => ({ setPoints: jest.fn(), setCenterPin: jest.fn(), classes: [{ code: "economy", name: "Economy" } as never], setClasses: jest.fn(), values: {}, setValues: jest.fn(), ...over });

describe("RideRequest", () => {
  it("starts with Where to?, then plans the ride", async () => {
    await render(<RideRequest {...props({})} />);
    expect(screen.getByText("Where to?")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("ride:start"));
    await waitFor(() => expect(screen.getByText("Plan your ride")).toBeTruthy());
  });

  it("filled from outside, shows the ride with its button and puts the points on the map", async () => {
    const p = props({ pickupAddress: "Capitol", dropoffAddress: "Airport", vehicleClass: "economy" });
    const c = ctx();
    await render(<RideContext.Provider value={c}><RideRequest {...p} /></RideContext.Provider>);
    expect(screen.getByText("Request Economy")).toBeTruthy();
    await waitFor(() => expect(c.setPoints).toHaveBeenCalled());
    await fireEvent.press(screen.getByTestId("submit:R.Request"));
    expect(p.submit).toHaveBeenCalled();
  });

  it("names the engine's errors; a ride ahead is scheduled", async () => {
    const p = { ...props({ pickupAddress: "Capitol", dropoffAddress: "Airport", pickupTime: "2030-01-01T10:00:00Z" }), errors: ["Sign up first"], errorNames: ["signUpFirst"] };
    await render(<RideRequest {...p} />);
    expect(screen.getByTestId("error:signUpFirst")).toBeTruthy();
    expect(screen.getByText("Schedule")).toBeTruthy();
  });
});
