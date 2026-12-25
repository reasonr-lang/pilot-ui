// Fareline's CardForm: Stripe's test cards in test mode.
import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { primitives as std } from "@reasonr/std-ui";
import own from "virtual:reasonr/primitives";
import type { RR } from "@reasonr/runtime";
import CardForm, { testCards } from "./CardForm";

const rr: RR = { root: { "data-rr": "x" }, submit: {}, open: {}, more: {}, input: () => ({}), result: () => ({}), item: () => ({}), holds: () => ({}), calls: () => ({}) };

describe("Fareline CardForm", () => {
  it("is Payments' own primitive: in the registry by its full name", () => {
    expect(std.CardForm).toBeUndefined();
    expect({ ...std, ...own }["Payments.CardForm"]).toBe(CardForm);
  });

  it("gives the payment method of the test card picked", () => {
    const onChange = vi.fn();
    const { getByText } = render(<CardForm value="" onChange={onChange} rr={rr} />);
    fireEvent.click(getByText("Mastercard •••• 4444"));
    expect(onChange).toHaveBeenCalledWith("pm_card_mastercard");
  });

  it("offers a card that pays and cards Stripe declines", () => {
    expect(testCards.map((c) => c.method)).toEqual([
      "pm_card_visa",
      "pm_card_mastercard",
      "pm_card_visa_chargeDeclined",
      "pm_card_chargeDeclined",
    ]);
  });
});
