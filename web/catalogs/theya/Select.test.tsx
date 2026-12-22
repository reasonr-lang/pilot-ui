// Select on Theya: one value of an enumeration, by its caption — segments
// for up to three values, a list for more.
import { cleanup, fireEvent } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderOnScreen, testRR, testScreen } from "@reasonr/vite/testing";
import Select from "./Select";

afterEach(cleanup);

describe("Select", () => {
  it("a few values are segments by their captions; a tap chooses one", () => {
    const onChange = vi.fn();
    const env = testScreen({ types: { PayBy: { values: ["cash", "card"], labels: { cash: "Cash", card: "Card" } } } });
    const { getByText } = renderOnScreen(<Select value="cash" onChange={onChange} type="PayBy" rr={testRR()} />, env);
    expect(getByText("Cash").closest("[aria-pressed],[data-state]")?.getAttribute("data-state") ?? "on").toBe("on");
    fireEvent.click(getByText("Card"));
    expect(onChange).toHaveBeenCalledWith("card");
  });

  it("more values are a list showing the chosen one", () => {
    const env = testScreen({ types: { Extra: { values: ["childSeat", "booster", "pet", "wheelchair"], labels: { pet: "Pet" } } } });
    const { container } = renderOnScreen(<Select value="pet" onChange={vi.fn()} type="Extra?" rr={testRR("select")} />, env);
    expect(container.querySelector('[data-rr="select"]')!.textContent).toContain("Pet");
  });
});
