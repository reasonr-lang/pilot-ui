// RideRequest on Theya: a ride's request in steps — Where to?, the two
// addresses, then the ride with its class, payment, options and one
// button. Every input stays mounted, so a form filled from outside shows
// its step.
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderOnScreen, testCommand, testScreen } from "@reasonr/vite/testing";
import type { Place } from "../../../types/Booking";
import RideRequest from "./RideRequest";
import { RideContext, type RideCtx } from "./ride";

afterEach(cleanup);

const input = (field: string, label?: string) => ({ key: field, field, label, node: <input aria-label={field} /> });
const inputs = [input("pickupAddress"), input("dropoffAddress"), input("vehicleClass"), input("paidBy"), input("pickupTime", "When"), input("note", "Note for the driver")];
const austin: Place[] = [{ label: "Texas Capitol", lat: 30.2747, lon: -97.7404 }];

const props = (values: Record<string, unknown> = {}) => ({
  ...testCommand(values),
  children: inputs,
  places: vi.fn((_: string) => Promise.resolve(austin)),
  placeAt: vi.fn((_lat: number, _lon: number) => Promise.resolve(austin)),
});

const stepOf = (c: HTMLElement) => c.querySelector("[data-rr-step]")!.getAttribute("data-rr-step");

describe("RideRequest", () => {
  it("an empty request starts with Where to?, and it opens the addresses", () => {
    const { getByRole, container, getByText } = render(<RideRequest {...props()} />);
    expect(stepOf(container)).toBe("start");
    fireEvent.click(getByRole("button", { name: "Where to?" }));
    expect(stepOf(container)).toBe("search");
    expect(getByText("Plan your ride")).toBeTruthy();
  });

  it("a request filled from outside shows its ride and the button", async () => {
    const p = props({ pickupAddress: "Capitol", dropoffAddress: "Airport", vehicleClass: "economy" });
    const { container } = render(<RideRequest {...p} />);
    expect(stepOf(container)).toBe("ride");
    fireEvent.click(container.querySelector('[data-rr="submit"]')!);
    await waitFor(() => expect(p.submit).toHaveBeenCalledTimes(1));
  });

  it("Change goes back to the addresses", () => {
    const { container, getByRole } = render(<RideRequest {...props({ pickupAddress: "Capitol", dropoffAddress: "Airport" })} />);
    expect(stepOf(container)).toBe("ride");
    fireEvent.click(getByRole("button", { name: "Change" }));
    expect(stepOf(container)).toBe("search");
  });

  it("every input stays mounted, the folded ones too", () => {
    const { container } = render(<RideRequest {...props()} />);
    for (const i of inputs) expect(container.querySelector(`[aria-label="${i.field}"]`)).toBeTruthy();
  });

  it("the button names the class, and Schedule for a ride ahead", () => {
    const ctx: RideCtx = { setPoints: vi.fn(), setCenterPin: vi.fn(), classes: [{ code: "comfort", name: "Comfort", fare: "34.10", surge: "1", minutes: 5 }], setClasses: vi.fn(), values: {}, setValues: vi.fn() };
    const values = { pickupAddress: "Capitol", dropoffAddress: "Airport", vehicleClass: "comfort" };
    const { container, rerender } = render(
      <RideContext.Provider value={ctx}>
        <RideRequest {...props(values)} />
      </RideContext.Provider>,
    );
    expect(container.querySelector('[data-rr="submit"]')!.textContent).toBe("Request Comfort");
    rerender(
      <RideContext.Provider value={ctx}>
        <RideRequest {...props({ ...values, pickupTime: "2026-12-07T09:00:00Z" })} />
      </RideContext.Provider>,
    );
    expect(container.querySelector('[data-rr="submit"]')!.textContent).toBe("Schedule Comfort");
  });

  it("the addresses' points go to the map", async () => {
    const setPoints = vi.fn();
    const ctx: RideCtx = { setPoints, setCenterPin: vi.fn(), classes: [], setClasses: vi.fn(), values: {}, setValues: vi.fn() };
    render(
      <RideContext.Provider value={ctx}>
        <RideRequest {...props({ pickupAddress: "Capitol", dropoffAddress: "" })} />
      </RideContext.Provider>,
    );
    await waitFor(() => expect(setPoints).toHaveBeenLastCalledWith({ lat: 30.2747, lon: -97.7404 }, undefined));
  });

  it("the pin: the map's point becomes the pickup's address", async () => {
    let onPin: ((pt: { lat: number; lon: number }) => void) | undefined;
    const ctx: RideCtx = { setPoints: vi.fn(), setCenterPin: (on) => void (onPin = on), classes: [], setClasses: vi.fn(), values: {}, setValues: vi.fn() };
    const p = props({ pickupAddress: "Capitol", dropoffAddress: "Airport" });
    const { getByText } = render(
      <RideContext.Provider value={ctx}>
        <RideRequest {...p} />
      </RideContext.Provider>,
    );
    fireEvent.click(getByText("Adjust the pickup on the map"));
    expect(getByText("Move the map to your pickup")).toBeTruthy();
    onPin!({ lat: 30.27, lon: -97.74 });
    await waitFor(() => expect(p.setValue).toHaveBeenCalledWith("pickupAddress", "Texas Capitol"));
    expect(p.placeAt).toHaveBeenCalledWith(30.27, -97.74);
  });

  it("a rider without a profile is led to create it", () => {
    const env = testScreen({ screens: { "Riders.RiderAccount": "Account" } });
    const p = { ...props({ pickupAddress: "Capitol", dropoffAddress: "Airport" }), errors: ["Sign up first"], errorNames: ["signUpFirst"] };
    const { getByText } = renderOnScreen(<RideRequest {...p} />, env);
    fireEvent.click(getByText("Create your profile"));
    expect(env.navigated).toEqual([{ screen: "Riders.RiderAccount", params: {} }]);
  });
});
