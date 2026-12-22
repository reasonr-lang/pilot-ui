// Countdown on Theya: the time left to a moment, ticking; past it, overdue.
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { testRR } from "@reasonr/vite/testing";
import Countdown, { left } from "./Countdown";

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-06T12:00:00Z"));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("Countdown", () => {
  it("minutes and seconds, hours when there are", () => {
    expect(left(65_000)).toBe("1:05");
    expect(left(3_725_000)).toBe("1:02:05");
    expect(left(-5)).toBe("0:00");
  });

  it("ticks every second", () => {
    const { container } = render(<Countdown value="2026-12-06T12:01:00Z" rr={testRR()} />);
    expect(container.textContent).toBe("1:00");
    act(() => void vi.advanceTimersByTime(1000));
    expect(container.textContent).toBe("0:59");
  });

  it("past the moment it is overdue", () => {
    const { container } = render(<Countdown value="2026-12-06T11:59:00Z" rr={testRR()} />);
    expect(container.textContent).not.toMatch(/\d:\d\d/);
    expect(container.textContent).not.toBe("");
  });
});
