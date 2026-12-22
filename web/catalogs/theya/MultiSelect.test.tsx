// MultiSelect on Theya: several values of an enumeration as chips that
// toggle; the chosen ones go in the enumeration's order.
import { cleanup, fireEvent } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderOnScreen, testRR, testScreen } from "@reasonr/vite/testing";
import MultiSelect from "./MultiSelect";

afterEach(cleanup);

const env = () => testScreen({ types: { Extra: { values: ["childSeat", "booster", "pet"], labels: { childSeat: "Child seat", booster: "Booster", pet: "Pet" } } } });

describe("MultiSelect", () => {
  it("a chip adds its value in the enumeration's order", () => {
    const onChange = vi.fn();
    const { getByRole } = renderOnScreen(<MultiSelect value={["pet"]} onChange={onChange} type="set<Extra>?" rr={testRR()} />, env());
    fireEvent.click(getByRole("button", { name: "Child seat" }));
    expect(onChange).toHaveBeenCalledWith(["childSeat", "pet"]);
  });

  it("a chosen chip takes its value away", () => {
    const onChange = vi.fn();
    const { getByRole } = renderOnScreen(<MultiSelect value={["pet", "booster"]} onChange={onChange} type="set<Extra>" rr={testRR()} />, env());
    fireEvent.click(getByRole("button", { name: "Pet" }));
    expect(onChange).toHaveBeenCalledWith(["booster"]);
  });
});
