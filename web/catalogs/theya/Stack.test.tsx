// Stack on Theya: the nodes inside, each once, in a column.
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { testItems, testRR } from "@reasonr/vite/testing";
import Stack from "./Stack";

afterEach(cleanup);

describe("Stack", () => {
  it("shows the nodes inside in their order", () => {
    const { container } = render(<Stack children={testItems({ a: <b>First</b>, b: <b>Second</b> })} rr={testRR()} />);
    expect([...container.querySelectorAll("b")].map((b) => b.textContent)).toEqual(["First", "Second"]);
  });

  it("without nodes it is empty", () => {
    const { container } = render(<Stack rr={testRR()} />);
    expect(container.textContent).toBe("");
  });
});
