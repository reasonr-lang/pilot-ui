// Section on Theya: its title over the nodes inside.
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { testItems, testRR } from "@reasonr/vite/testing";
import Section from "./Section";

afterEach(cleanup);

describe("Section", () => {
  it("has its title over the nodes inside", () => {
    const { getByRole, getByText } = render(<Section caption="Saved places" children={testItems({ home: <span>Home</span> })} rr={testRR()} />);
    expect(getByRole("heading", { name: "Saved places" })).toBeTruthy();
    expect(getByText("Home")).toBeTruthy();
  });

  it("without a title shows only the nodes", () => {
    const { queryByRole, getByText } = render(<Section children={testItems({ home: <span>Home</span> })} rr={testRR()} />);
    expect(queryByRole("heading")).toBeNull();
    expect(getByText("Home")).toBeTruthy();
  });
});
