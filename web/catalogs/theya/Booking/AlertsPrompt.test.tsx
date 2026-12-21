// AlertsPrompt on Theya: the ride sheet's offer of alerts on this device.
// The browser is asked only after Turn on; Not now says where to turn them
// on and does not ask again on the device.
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { testCommand } from "@reasonr/vite/testing";
import AlertsPrompt, { declinedKey } from "./AlertsPrompt";
import { TokenGate } from "../ui";

beforeEach(() => localStorage.removeItem(declinedKey));
afterEach(cleanup);

describe("AlertsPrompt", () => {
  it("offers alerts with why", () => {
    const { getByText } = render(<AlertsPrompt {...testCommand()} />);
    expect(getByText("Know when your driver arrives")).toBeTruthy();
    expect(getByText("Turn on")).toBeTruthy();
  });

  it("Turn on sends the device's token once", async () => {
    const cmd = testCommand({ token: "web-0123" });
    const { getByText } = render(<AlertsPrompt {...cmd} />);
    fireEvent.click(getByText("Turn on"));
    await waitFor(() => expect(cmd.submit).toHaveBeenCalledTimes(1));
  });

  it("the token input waits for Turn on: it is not armed before", () => {
    let seen: { armed: boolean } | null = null;
    function Probe() {
      return <TokenGate.Consumer>{(g) => ((seen = g), null)}</TokenGate.Consumer>;
    }
    const { getByText } = render(<AlertsPrompt {...testCommand()} children={[{ key: "1", field: "token", node: <Probe /> }]} />);
    expect(seen).toEqual({ armed: false });
    fireEvent.click(getByText("Turn on"));
    expect(seen).toEqual({ armed: true });
  });

  it("Not now says where to turn alerts on and does not ask again on the device", () => {
    const { getByText, queryByText } = render(<AlertsPrompt {...testCommand()} />);
    fireEvent.click(getByText("Not now"));
    expect(getByText(/Account → Notifications/)).toBeTruthy();
    expect(localStorage.getItem(declinedKey)).toBe("1");
    cleanup();
    render(<AlertsPrompt {...testCommand()} />);
    expect(queryByText("Turn on")).toBeNull();
  });

  it("the engine's error shows under the offer", () => {
    const { getByRole } = render(<AlertsPrompt {...testCommand()} errors={["The token is required"]} errorNames={["tokenRequired"]} />);
    expect(getByRole("alert").textContent).toBe("The token is required");
  });
});
