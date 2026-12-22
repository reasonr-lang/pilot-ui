// Form on Theya: the command's inputs with their labels, its errors and one
// full-width button.
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { testCommand } from "@reasonr/vite/testing";
import Form from "./Form";

afterEach(cleanup);

const inputs = [
  { key: "1", label: "Name", field: "name", inputId: "name", node: <input id="name" /> },
  { key: "2", label: "Phone", field: "phone", inputId: "phone", node: <input id="phone" /> },
];

describe("Form", () => {
  it("each input has its label", () => {
    const { getByLabelText } = render(<Form {...testCommand()} steps={false} children={inputs} caption="Save" />);
    expect(getByLabelText("Name")).toBeTruthy();
    expect(getByLabelText("Phone")).toBeTruthy();
  });

  it("the button submits, labeled for UI tests", () => {
    const cmd = testCommand();
    const { container } = render(<Form {...cmd} steps={false} children={inputs} caption="Save" />);
    fireEvent.click(container.querySelector('[data-rr="submit"]')!);
    expect(cmd.submit).toHaveBeenCalledTimes(1);
  });

  it("without a caption the button says Submit; errors show", () => {
    const { getByText, getByRole } = render(<Form {...testCommand()} steps={false} errors={["Name is required"]} errorNames={["nameRequired"]} />);
    expect(getByText("Submit")).toBeTruthy();
    expect(getByRole("alert").textContent).toBe("Name is required");
  });
});
