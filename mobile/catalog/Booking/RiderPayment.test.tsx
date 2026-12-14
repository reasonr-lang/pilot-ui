// How the rider pays: cash or card.
import { fireEvent, render, screen } from "@testing-library/react-native";
import RiderPayment from "./RiderPayment";
import { rr } from "../helpers";

describe("RiderPayment", () => {
  it("offers cash and card, not the account", async () => {
    const change = jest.fn();
    await render(<RiderPayment value="cash" onChange={change} rr={rr("R.Pay")} />);
    expect(screen.queryByText("Account")).toBeNull();
    await fireEvent.press(screen.getByTestId("place:R.Pay:card"));
    expect(change).toHaveBeenCalledWith("card");
  });
});
