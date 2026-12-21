// DateTime on Theya: a moment in the record's zone when it has one,
// otherwise in the device's.
import { cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { renderOnScreen, testRR } from "@reasonr/vite/testing";
import DateTime from "./DateTime";

afterEach(cleanup);

describe("DateTime", () => {
  it("in the record's zone", () => {
    const { container } = renderOnScreen(<DateTime value="2026-12-06T18:30:00Z" zone="America/Chicago" rr={testRR()} />);
    expect(container.textContent).toMatch(/Dec 6.*12:30\s?PM/);
  });

  it("without a zone it is still shown", () => {
    const { container } = renderOnScreen(<DateTime value="2026-12-06T18:30:00Z" zone="" rr={testRR()} />);
    expect(container.textContent).toMatch(/2026|Dec/);
  });
});
