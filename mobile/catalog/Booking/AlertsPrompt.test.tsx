// The offer to hear of the driver on this phone.
import { fireEvent, render, screen } from "@testing-library/react-native";
import AlertsPrompt, { forget } from "./AlertsPrompt";
import { rr } from "../helpers";

const props = () => ({ submit: jest.fn().mockResolvedValue(true), busy: false, errors: [], errorNames: [], values: {}, setValue: jest.fn(), children: [], rr: rr("R.Alerts") });

describe("AlertsPrompt", () => {
  beforeEach(forget);

  it("Turn on sends the phone's token", async () => {
    const p = props();
    await render(<AlertsPrompt {...p} />);
    await fireEvent.press(screen.getByTestId("submit:R.Alerts"));
    expect(p.submit).toHaveBeenCalled();
  });

  it("Not now says where to turn them on, and does not ask again", async () => {
    const { unmount } = await render(<AlertsPrompt {...props()} />);
    await fireEvent.press(screen.getByText("Not now"));
    expect(screen.getByText(/Account → Notifications/)).toBeTruthy();
    unmount();
    await render(<AlertsPrompt {...props()} />);
    expect(screen.queryByText("Know when your driver arrives")).toBeNull();
  });
});
