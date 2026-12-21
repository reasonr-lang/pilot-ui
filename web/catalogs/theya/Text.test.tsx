// Text on Theya: a value as text; an enumeration's value by its caption.
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { renderOnScreen, testRR, testScreen } from "@reasonr/vite/testing";
import Text from "./Text";

afterEach(cleanup);

describe("Text", () => {
  it("shows a string as it is, labeled for UI tests", () => {
    const { getByText } = render(<Text value="Toyota Camry" type="string" rr={testRR("field:car")} />);
    expect(getByText("Toyota Camry").getAttribute("data-rr")).toBe("field:car");
  });

  it("an enumeration's value shows by its caption", () => {
    const env = testScreen({ types: { PayBy: { values: ["cash", "card"], labels: { cash: "Cash to the driver" } } } });
    const { getByText } = renderOnScreen(<Text value="cash" type="PayBy" rr={testRR()} />, env);
    expect(getByText("Cash to the driver")).toBeTruthy();
  });
});
