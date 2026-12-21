// Tag on Theya: an enumeration's value as a badge with its caption.
import { cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { renderOnScreen, testRR, testScreen } from "@reasonr/vite/testing";
import Tag from "./Tag";

afterEach(cleanup);

const env = () => testScreen({ types: { Extra: { values: ["childSeat", "pet"], labels: { childSeat: "Child seat" } } } });

describe("Tag", () => {
  it("is a badge with the value's caption", () => {
    const { getByText } = renderOnScreen(<Tag value="childSeat" type="Extra" rr={testRR("tag")} />, env());
    expect(getByText("Child seat").getAttribute("data-rr")).toBe("tag");
  });

  it("no value shows nothing", () => {
    const { container } = renderOnScreen(<Tag value={null as unknown as string} type="Extra" rr={testRR()} />, env());
    expect(container.textContent).toBe("");
  });
});
