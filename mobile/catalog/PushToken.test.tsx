// Fareline's PushToken on the phone: the token this phone keeps.
import { render, screen } from "@testing-library/react-native";
import { mobileHost, type RR } from "@tycheg/reasonr-mobile";
import PushToken, { deviceToken } from "./PushToken";

const l = (s: string) => mobileHost.label(s);
const rr: RR = { root: l("x"), submit: l("s"), open: l("o"), more: l("m"), input: l, result: () => l("r"), item: () => l("i") };

describe("PushToken", () => {
  it("makes the phone's token once", () => {
    const t = deviceToken();
    expect(t).toMatch(/^phone-[0-9a-f]{24}$/);
    expect(deviceToken()).toBe(t);
  });

  it("fills an untouched form with it, keeps one set on purpose", async () => {
    const change = jest.fn();
    const { rerender } = await render(<PushToken onChange={change} rr={rr} />);
    expect(change).toHaveBeenCalledWith(deviceToken());
    change.mockClear();
    await rerender(<PushToken value="" onChange={change} rr={rr} />);
    expect(change).not.toHaveBeenCalled();
    expect(screen.getByText("Asking the phone for its token…")).toBeTruthy();
  });
});
