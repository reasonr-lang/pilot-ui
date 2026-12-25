// Fareline's Money on the phone: dollars with two digits.
import { render, screen } from "@testing-library/react-native";
import { mobileHost, type RR } from "@reasonr/mobile";
import Money, { money } from "./Money";

const l = (s: string) => mobileHost.label(s);
const rr: RR = { root: l("x"), submit: l("s"), open: l("o"), more: l("m"), input: l, result: () => l("r"), item: () => l("i"), holds: () => l("h"), calls: () => l("c") };

describe("Money", () => {
  it("an amount in dollars", async () => {
    expect(money("27.9")).toBe("$27.90");
    expect(money(null)).toBe("");
    await render(<Money value="27.96" rr={rr} />);
    expect(screen.getByTestId("x").props.children).toBe("$27.96");
  });

  it("nothing without an amount", async () => {
    await render(<Money value="" rr={rr} />);
    expect(screen.queryByTestId("x")).toBeNull();
  });
});
