// Fareline's DevicePushToken: the device's token for notifications.
import { render, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { primitives as std } from "@reasonr/std-ui";
import own from "virtual:reasonr/primitives";
import type { RR } from "@reasonr/runtime";
import DevicePushToken, { deviceToken, storageKey } from "./DevicePushToken";

const rr: RR = { root: { "data-rr": "x" }, submit: {}, open: {}, more: {}, input: () => ({}), result: () => ({}), item: () => ({}), holds: () => ({}), calls: () => ({}) };

function memory() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m };
}

describe("Fareline DevicePushToken", () => {
  it("replaces the platform's primitive", () => {
    expect(std.DevicePushToken).not.toBe(DevicePushToken);
    expect({ ...std, ...own }.DevicePushToken).toBe(DevicePushToken);
  });

  it("makes the device's token once and keeps it", () => {
    const s = memory();
    const first = deviceToken(s);
    expect(first).toMatch(/^web-[0-9a-f]{24}$/);
    expect(deviceToken(s)).toBe(first);
    expect(s.m.get(storageKey)).toBe(first);
  });

  it("fills an untouched form with the device's token without a push key", async () => {
    window.localStorage.removeItem(storageKey);
    const onChange = vi.fn();
    render(<DevicePushToken value={undefined as never} onChange={onChange} rr={rr} />);
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(expect.stringMatching(/^web-/)));
  });

  it("keeps a token emptied on purpose empty", async () => {
    const onChange = vi.fn();
    render(<DevicePushToken value="" onChange={onChange} rr={rr} />);
    await new Promise((r) => setTimeout(r, 50));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("shows the token it has", () => {
    const { getByText } = render(<DevicePushToken value="web-0123456789abcdef01234567" onChange={vi.fn()} rr={rr} />);
    expect(getByText("This device: web-0123456789abcdef0123…")).toBeTruthy();
  });
});
