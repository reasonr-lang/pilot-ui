// Link on Theya: a row that goes to its screen without reloading the page.
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { testRR } from "@reasonr/vite/testing";
import Link from "./Link";

afterEach(cleanup);

describe("Link", () => {
  it("has its caption and the screen's address; a tap goes there", () => {
    const go = vi.fn();
    const { getByText, container } = render(<Link href="/ui/Rider/Riders.RiderPlaces" go={go} caption="Saved places" rr={testRR("link")} />);
    expect(getByText("Saved places")).toBeTruthy();
    expect(container.querySelector('a[href="/ui/Rider/Riders.RiderPlaces"]')).toBeTruthy();
    fireEvent.click(getByText("Saved places"));
    expect(go).toHaveBeenCalledTimes(1);
  });
});
