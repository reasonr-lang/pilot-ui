// CardForm on Theya: a Stripe payment method for a card; in test mode one
// of Stripe's test cards.
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { testRR } from "@reasonr/vite/testing";
import { testCards } from "../../../lib/cards";
import CardForm from "./CardForm";

afterEach(cleanup);

describe("CardForm", () => {
  it("offers Stripe's test cards; a pick passes its payment method", () => {
    const onChange = vi.fn();
    const { getByText } = render(<CardForm onChange={onChange} rr={testRR()} />);
    for (const c of testCards) expect(getByText(c.label)).toBeTruthy();
    fireEvent.click(getByText(testCards[1].label));
    expect(onChange).toHaveBeenCalledWith(testCards[1].method);
  });

  it("the engine's error shows", () => {
    const { getByText } = render(<CardForm onChange={vi.fn()} error="The card was declined" rr={testRR()} />);
    expect(getByText("The card was declined")).toBeTruthy();
  });
});
