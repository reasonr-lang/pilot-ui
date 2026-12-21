// DateTimeInput on Theya: a moment in the device's time zone; the value is
// UTC to the second.
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { testRR } from "@reasonr/vite/testing";
import DateTimeInput from "./DateTimeInput";

afterEach(cleanup);

describe("DateTimeInput", () => {
  it("passes the moment in UTC without milliseconds, and shows it back", () => {
    const onChange = vi.fn();
    const { container, rerender } = render(<DateTimeInput onChange={onChange} rr={testRR()} />);
    const box = container.querySelector("input")!;
    fireEvent.change(box, { target: { value: "2026-12-06T18:30" } });
    const utc = onChange.mock.calls[0][0] as string;
    expect(utc).toMatch(/^2026-12-0[67]T\d\d:30:00Z$/);
    expect(new Date(utc).getTime()).toBe(new Date("2026-12-06T18:30").getTime());
    rerender(<DateTimeInput value={utc} onChange={onChange} rr={testRR()} />);
    expect(box.value).toBe("2026-12-06T18:30");
  });

  it("emptied, it is none", () => {
    const onChange = vi.fn();
    const { container } = render(<DateTimeInput value="2026-12-06T18:30:00Z" onChange={onChange} rr={testRR()} />);
    fireEvent.change(container.querySelector("input")!, { target: { value: "" } });
    expect(onChange).toHaveBeenCalledWith(undefined);
  });
});
