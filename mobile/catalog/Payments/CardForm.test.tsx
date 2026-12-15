// A Stripe test card for the card form.
import { fireEvent, render, screen } from "@testing-library/react-native";
import CardForm from "./CardForm";
import { rr } from "../helpers";

describe("CardForm", () => {
  it("picks one of Stripe's test cards", async () => {
    const change = jest.fn();
    await render(<CardForm onChange={change} rr={rr("P.Card")} />);
    expect(screen.getByText("Visa •••• 4242")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("place:P.Card:pm_card_mastercard"));
    expect(change).toHaveBeenCalledWith("pm_card_mastercard");
  });
});
