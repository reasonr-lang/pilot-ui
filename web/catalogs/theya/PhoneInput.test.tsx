// PhoneInput on Theya: a phone number in international form, spaces and
// brackets dropped as it is typed.
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { testRR } from "@reasonr/vite/testing";
import PhoneInput from "./PhoneInput";

afterEach(cleanup);

describe("PhoneInput", () => {
  it("passes the number without spaces, dashes or brackets", () => {
    const onChange = vi.fn();
    const { container } = render(<PhoneInput onChange={onChange} type="string" rr={testRR()} />);
    const box = container.querySelector("input")!;
    expect(box.type).toBe("tel");
    fireEvent.change(box, { target: { value: "+1 (512) 555-0140" } });
    expect(onChange).toHaveBeenCalledWith("+15125550140");
  });

  it("emptied, an optional number is none", () => {
    const onChange = vi.fn();
    const { container } = render(<PhoneInput value="+1" onChange={onChange} type="string?" rr={testRR()} />);
    fireEvent.change(container.querySelector("input")!, { target: { value: "" } });
    expect(onChange).toHaveBeenCalledWith(undefined);
  });
});
