// Checkbox on Theya: a yes or no as a switch.
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { testRR } from "@reasonr/vite/testing";
import Checkbox from "./Checkbox";

afterEach(cleanup);

describe("Checkbox", () => {
  it("is a switch showing the value; a tap turns it", () => {
    const onChange = vi.fn();
    const { getByRole } = render(<Checkbox value={false} onChange={onChange} rr={testRR()} />);
    const sw = getByRole("switch");
    expect(sw.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(sw);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("without a value it is off", () => {
    const { getByRole } = render(<Checkbox onChange={vi.fn()} rr={testRR()} />);
    expect(getByRole("switch").getAttribute("aria-checked")).toBe("false");
  });
});
