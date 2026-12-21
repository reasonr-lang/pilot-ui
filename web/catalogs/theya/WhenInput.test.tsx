// WhenInput on Theya: now or later. Now is none; later picks a day (today
// and the next six) and a time on a 15-minute step, the past left out.
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { testRR } from "@reasonr/vite/testing";
import WhenInput from "./WhenInput";

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-06T10:07:00"));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("WhenInput", () => {
  it("without a value it is now, with no day or time to pick", () => {
    const { getByText, container } = render(<WhenInput onChange={vi.fn()} rr={testRR()} />);
    expect(getByText("Now").closest("[data-state]")?.getAttribute("data-state")).toBe("on");
    expect(container.querySelector('[data-rr="when:day"]')).toBeNull();
  });

  it("later is half an hour from now on the 15-minute step", () => {
    const onChange = vi.fn();
    const { getByText } = render(<WhenInput onChange={onChange} rr={testRR()} />);
    fireEvent.click(getByText("Later"));
    expect(new Date(onChange.mock.calls[0][0]).getTime()).toBe(new Date("2026-12-06T10:45:00").getTime());
    expect(onChange.mock.calls[0][0]).toMatch(/:00Z$/);
  });

  it("a later value shows its day and time; now again is none", () => {
    const onChange = vi.fn();
    const at = new Date("2026-12-07T09:15:00").toISOString().replace(/\.\d{3}Z$/, "Z");
    const { getByText, container } = render(<WhenInput value={at} onChange={onChange} rr={testRR()} />);
    expect(container.querySelector('[data-rr="when:day"]')!.textContent).toBe("Tomorrow");
    expect(container.querySelector('[data-rr="when:time"]')!.textContent).toMatch(/9:15/);
    fireEvent.click(getByText("Now"));
    expect(onChange).toHaveBeenCalledWith(undefined);
  });
});
