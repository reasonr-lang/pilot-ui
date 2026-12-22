// NumberInput on Theya: a decimal or a bigint goes as a string, an int or
// a float as a number; what is not a number is not passed.
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { testRR } from "@reasonr/vite/testing";
import NumberInput from "./NumberInput";

afterEach(cleanup);

const typeIn = (type: string, text: string) => {
  const onChange = vi.fn();
  const { container } = render(<NumberInput onChange={onChange} type={type} rr={testRR()} />);
  fireEvent.change(container.querySelector("input")!, { target: { value: text } });
  cleanup();
  return onChange.mock.calls;
};

describe("NumberInput", () => {
  it("a decimal stays a string: no float rounding of money", () => {
    expect(typeIn("decimal", "27.10")).toEqual([["27.10"]]);
  });

  it("an int is a number", () => {
    expect(typeIn("int", "42")).toEqual([[42]]);
  });

  it("not a number is not passed; empty is none", () => {
    expect(typeIn("int", "4x")).toEqual([]);
    expect(typeIn("int?", " ")).toEqual([[undefined]]);
  });

  it("shows its value", () => {
    const { container } = render(<NumberInput value={7} onChange={vi.fn()} type="int" rr={testRR()} />);
    expect(container.querySelector("input")!.value).toBe("7");
  });
});
