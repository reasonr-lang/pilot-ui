// Row on Theya: the nodes inside, each once, in a row.
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { testItems, testRR } from "@reasonr/vite/testing";
import Row from "./Row";

afterEach(cleanup);

describe("Row", () => {
  it("shows the nodes inside in their order", () => {
    const { container } = render(<Row children={testItems({ a: <b>First</b>, b: <b>Second</b> })} rr={testRR()} />);
    expect([...container.querySelectorAll("b")].map((b) => b.textContent)).toEqual(["First", "Second"]);
  });

  it("without nodes it is empty", () => {
    const { container } = render(<Row rr={testRR()} />);
    expect(container.textContent).toBe("");
  });
});
