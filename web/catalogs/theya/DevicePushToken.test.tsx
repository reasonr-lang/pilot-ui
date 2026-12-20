// DevicePushToken on Theya: the device's token for notifications. Inside the
// alerts offer it waits for Turn on (TokenGate); elsewhere it asks the
// device at once. A token emptied on purpose stays empty.
import { cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { testRR } from "@tycheg/reasonr-vite/testing";
import DevicePushToken from "./DevicePushToken";
import { TokenGate } from "./ui";

vi.mock("../../lib/device", () => ({
  env: {},
  deviceToken: () => "web-0123",
  subscription: () => Promise.resolve(null),
  pushKey: () => "",
}));

afterEach(cleanup);

describe("DevicePushToken", () => {
  it("an untouched one takes the device's token", async () => {
    const onChange = vi.fn();
    render(<DevicePushToken onChange={onChange} rr={testRR()} />);
    await waitFor(() => expect(onChange).toHaveBeenCalledWith("web-0123"));
  });

  it("behind a gate that is not armed it does not ask the device", async () => {
    const onChange = vi.fn();
    render(
      <TokenGate.Provider value={{ armed: false }}>
        <DevicePushToken onChange={onChange} rr={testRR()} />
      </TokenGate.Provider>,
    );
    await new Promise((r) => setTimeout(r, 30));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("a token emptied on purpose stays empty", async () => {
    const onChange = vi.fn();
    render(<DevicePushToken value="" onChange={onChange} rr={testRR()} />);
    await new Promise((r) => setTimeout(r, 30));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("says when the device is ready", () => {
    const { getByText } = render(<DevicePushToken value="web-0123" onChange={vi.fn()} rr={testRR()} />);
    expect(getByText("This device is ready for notifications")).toBeTruthy();
  });
});
