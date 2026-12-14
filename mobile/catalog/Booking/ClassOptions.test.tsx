// The classes to choose, with their fares and how soon a car comes.
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import ClassOptions from "./ClassOptions";
import { rr } from "../helpers";

describe("ClassOptions", () => {
  it("lists the classes and chooses one", async () => {
    const change = jest.fn();
    const options = jest.fn().mockResolvedValue([
      { code: "economy", name: "Economy", minutes: 4, fare: "12.5", surge: "1" },
      { code: "limo", name: "Limo", minutes: null, fare: "40", surge: "1.5" },
    ]);
    await render(<ClassOptions options={options} value="economy" onChange={change} rr={rr("R.Class")} />);
    await waitFor(() => expect(screen.getByText("Economy")).toBeTruthy());
    expect(screen.getByText("4 min away")).toBeTruthy();
    expect(screen.getByText("No cars near right now")).toBeTruthy();
    expect(screen.getByText("$40.00 ×1.5")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("place:R.Class:limo"));
    expect(change).toHaveBeenCalledWith("limo");
  });
});
