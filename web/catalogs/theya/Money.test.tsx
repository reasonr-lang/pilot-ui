// Money on Theya: an amount in dollars, always with its currency.
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { testRR } from "@reasonr/vite/testing";
import Money from "./Money";

afterEach(cleanup);

describe("Money", () => {
  it("has its currency and cents", () => {
    const { getByText } = render(<Money value="27.96" rr={testRR()} />);
    expect(getByText("$27.96")).toBeTruthy();
  });

  it("a whole amount keeps its cents; thousands are grouped", () => {
    const { getByText } = render(<Money value="1250" rr={testRR()} />);
    expect(getByText("$1,250.00")).toBeTruthy();
  });

  it("no amount shows nothing", () => {
    const { container } = render(<Money value="" rr={testRR()} />);
    expect(container.textContent).toBe("");
  });
});
