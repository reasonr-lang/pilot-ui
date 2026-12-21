// TextInput on Theya: text; emptied, an optional parameter gets none.
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { testRR } from "@reasonr/vite/testing";
import TextInput from "./TextInput";

afterEach(cleanup);

const box = (c: HTMLElement) => c.querySelector("input")!;

describe("TextInput", () => {
  it("shows the value and passes what is typed", () => {
    const onChange = vi.fn();
    const { container } = render(<TextInput value="Emma" onChange={onChange} type="string" rr={testRR()} />);
    expect(box(container).value).toBe("Emma");
    fireEvent.change(box(container), { target: { value: "Emma Moore" } });
    expect(onChange).toHaveBeenCalledWith("Emma Moore");
  });

  it("emptied: an optional parameter gets none, a required one an empty string", () => {
    const onChange = vi.fn();
    const { container, rerender } = render(<TextInput value="x" onChange={onChange} type="string?" rr={testRR()} />);
    fireEvent.change(box(container), { target: { value: "" } });
    expect(onChange).toHaveBeenLastCalledWith(undefined);
    rerender(<TextInput value="x" onChange={onChange} type="string" rr={testRR()} />);
    fireEvent.change(box(container), { target: { value: "" } });
    expect(onChange).toHaveBeenLastCalledWith("");
  });

  it("without a value it is empty", () => {
    const { container } = render(<TextInput onChange={vi.fn()} rr={testRR()} />);
    expect(box(container).value).toBe("");
  });
});
