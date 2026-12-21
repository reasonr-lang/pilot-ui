// Menu on Theya: the bottom navigation — a tab for each screen and a group
// as one tab with the list of its screens; the open screen's tab is marked.
import { cleanup, fireEvent, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { renderOnScreen, testRR, testScreen } from "@reasonr/vite/testing";
import type { Item } from "@reasonr/runtime";
import Menu from "./Menu";

afterEach(cleanup);

const tab = (screen: string, label: string): Item => ({ key: screen, screen, label, node: null });
const tabs: Item[] = [
  tab("Booking.RiderHome", "Ride"),
  tab("Booking.RiderActivity", "Activity"),
  { key: "g", label: "Account", node: null, primitive: "MenuGroup", items: [tab("Riders.RiderAccount", "Profile"), tab("Riders.RiderPlaces", "Saved places")] },
];

describe("Menu", () => {
  it("a tab for each screen and one for the group", () => {
    const { container } = renderOnScreen(<Menu children={tabs} rr={testRR()} />);
    expect(container.querySelector('[data-rr="link:Booking.RiderHome"]')).toBeTruthy();
    expect(container.querySelector('[data-rr="link:Booking.RiderActivity"]')).toBeTruthy();
    expect(container.querySelector('[data-rr="group:Account"]')).toBeTruthy();
  });

  it("a tab opens its screen in the app", () => {
    const env = testScreen();
    const { container } = renderOnScreen(<Menu children={tabs} rr={testRR()} />, env);
    fireEvent.click(container.querySelector('[data-rr="link:Booking.RiderActivity"]')!);
    expect(env.navigated).toEqual([{ screen: "Booking.RiderActivity", params: {} }]);
  });

  it("the group opens the list of its screens; one opens in the app", () => {
    const env = testScreen();
    const { container, getByRole } = renderOnScreen(<Menu children={tabs} rr={testRR()} />, env);
    fireEvent.click(container.querySelector('[data-rr="group:Account"]')!);
    const hub = getByRole("dialog", { name: "Account" });
    fireEvent.click(within(hub).getByText("Saved places"));
    expect(env.navigated).toEqual([{ screen: "Riders.RiderPlaces", params: {} }]);
  });
});
