// StateBadge on Theya: a state by its caption, its tone by its place among
// the states: the first neutral, the last that is not a failure success,
// a failure danger, the rest in progress.
import { cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { renderOnScreen, testRR, testScreen } from "@reasonr/vite/testing";
import StateBadge from "./StateBadge";

afterEach(cleanup);

// A ride's states in the model's order: completed comes before cancelled.
const statuses = ["booked", "assigned", "arrived", "onBoard", "completed", "cancelled"];
const env = () => testScreen({ types: { RideStatus: { values: statuses, labels: { assigned: "Driver assigned" } } } });

const toneOf = (status: string): string => {
  const { container } = renderOnScreen(<StateBadge value={status} type="RideStatus" rr={testRR("badge")} />, env());
  const cls = container.querySelector('[data-rr="badge"]')!.className;
  cleanup();
  return ["success", "danger", "info", "neutral"].find((t) => cls.includes(`bg-${t}-`)) ?? cls;
};

describe("StateBadge", () => {
  it("shows the state's caption", () => {
    const { getByText } = renderOnScreen(<StateBadge value="assigned" type="RideStatus" rr={testRR()} />, env());
    expect(getByText("Driver assigned")).toBeTruthy();
  });

  it("a ride starts neutral, goes in progress, completes in success, a cancellation is danger", () => {
    expect(statuses.map(toneOf)).toEqual(["neutral", "info", "info", "info", "success", "danger"]);
  });
});
