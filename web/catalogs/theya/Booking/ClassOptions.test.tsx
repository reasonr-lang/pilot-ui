// ClassOptions on Theya: the classes as rows — how soon a car comes and the
// fare — the chosen one marked; they reload when the trip changes.
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { testRR } from "@reasonr/vite/testing";
import type { RideOption } from "../../../types/Booking";
import ClassOptions from "./ClassOptions";
import { RideContext, type RideCtx } from "./ride";

afterEach(cleanup);

const rows: RideOption[] = [
  { code: "economy", name: "Economy", fare: "27.96", surge: "1", minutes: 2 },
  { code: "comfort", name: "Comfort", fare: "34.10", surge: "1.5", minutes: 5 },
  { code: "van", name: "Van", fare: null, surge: "1", minutes: null },
];

describe("ClassOptions", () => {
  it("each class with how soon a car comes and its fare; surge shows", async () => {
    const { findByText, getByText } = render(<ClassOptions value="economy" onChange={vi.fn()} options={() => Promise.resolve(rows)} rr={testRR()} />);
    await findByText("Economy");
    expect(getByText("2 min away")).toBeTruthy();
    expect(getByText("$27.96")).toBeTruthy();
    expect(getByText("×1.5")).toBeTruthy();
    expect(getByText("No cars near right now")).toBeTruthy();
  });

  it("the chosen one is checked; a tap chooses another by its code", async () => {
    const onChange = vi.fn();
    const { findByRole, getByText } = render(<ClassOptions value="economy" onChange={onChange} options={() => Promise.resolve(rows)} rr={testRR()} />);
    expect((await findByRole("radio", { checked: true })).textContent).toContain("Economy");
    fireEvent.click(getByText("Van"));
    expect(onChange).toHaveBeenCalledWith("van");
  });

  it("they reload when the trip changes and tell the request", async () => {
    const options = vi.fn(() => Promise.resolve(rows));
    const ctx = (values: Record<string, unknown>): RideCtx => ({ setPoints: vi.fn(), setCenterPin: vi.fn(), classes: [], setClasses, values, setValues: vi.fn() });
    const setClasses = vi.fn();
    const { rerender } = render(
      <RideContext.Provider value={ctx({ pickupAddress: "Capitol" })}>
        <ClassOptions value="economy" onChange={vi.fn()} options={options} rr={testRR()} />
      </RideContext.Provider>,
    );
    await waitFor(() => expect(setClasses).toHaveBeenCalledWith(rows));
    rerender(
      <RideContext.Provider value={ctx({ pickupAddress: "Capitol", dropoffAddress: "Airport" })}>
        <ClassOptions value="economy" onChange={vi.fn()} options={options} rr={testRR()} />
      </RideContext.Provider>,
    );
    await waitFor(() => expect(options).toHaveBeenCalledTimes(2));
  });
});
