// RiderPayment on Theya: cash to the driver or a card; the rider app does
// not offer a business account.
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { testRR } from "@reasonr/vite/testing";
import RiderPayment from "./RiderPayment";

afterEach(cleanup);

describe("RiderPayment", () => {
  it("offers cash and card, not the account", () => {
    const { getByText, queryByText } = render(<RiderPayment value="cash" onChange={vi.fn()} rr={testRR()} />);
    expect(getByText("Cash")).toBeTruthy();
    expect(getByText("Card")).toBeTruthy();
    expect(queryByText(/account/i)).toBeNull();
  });

  it("a tap chooses the card", () => {
    const onChange = vi.fn();
    const { getByText } = render(<RiderPayment value="cash" onChange={onChange} rr={testRR()} />);
    fireEvent.click(getByText("Card"));
    expect(onChange).toHaveBeenCalledWith("card");
  });
});
