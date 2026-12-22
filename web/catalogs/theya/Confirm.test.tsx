// Confirm on Theya: a button that asks to confirm, with the parameters not passed in the sheet.
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { testCommand } from "@reasonr/vite/testing";
import Confirm from "./Confirm";

afterEach(cleanup);

const inputs = [{ key: "1", label: "Reason", field: "reason", inputId: "reason", node: <input id="reason" /> }];

describe("Confirm", () => {
  it("the sheet opens with the inputs, and Confirm submits", async () => {
    const cmd = testCommand();
    const { getByText, findByLabelText, container } = render(<Confirm {...cmd} children={inputs} caption="Cancel ride" />);
    expect(container.querySelector('[data-rr="open"]')!.textContent).toBe("Cancel ride");
    fireEvent.click(getByText("Cancel ride"));
    expect(await findByLabelText("Reason")).toBeTruthy();
    fireEvent.click(document.querySelector('[data-rr="submit"]')!);
    await waitFor(() => expect(cmd.submit).toHaveBeenCalledTimes(1));
    expect(document.querySelector('[data-rr="submit"]')!.textContent).toBe("Confirm");
  });
});
