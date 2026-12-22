// With on Theya: the query's data goes to the nodes inside (the runtime
// does that); With itself shows only them, nothing of the data.
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { testItems, testRR } from "@reasonr/vite/testing";
import With from "./With";

afterEach(cleanup);

describe("With", () => {
  it("shows the nodes inside and not the data", () => {
    const { container } = render(<With data={{ pickupAddress: "Capitol" }} loading={false} children={testItems({ map: <span>The map</span> })} rr={testRR()} />);
    expect(container.textContent).toBe("The map");
  });
});
