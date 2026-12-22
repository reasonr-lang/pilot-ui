// Button on Theya: a command in one tap, its errors under it; in the ride
// sheet's summary it is the main, filled one.
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { testCommand } from "@reasonr/vite/testing";
import Button from "./Button";
import { MainAction } from "./ui";

afterEach(cleanup);

describe("Button", () => {
  it("a tap submits the command", () => {
    const cmd = testCommand();
    const { getByText } = render(<Button {...cmd} caption="Done" />);
    fireEvent.click(getByText("Done"));
    expect(cmd.submit).toHaveBeenCalledTimes(1);
  });

  it("the command's errors show under it, each labeled by its name", () => {
    const cmd = { ...testCommand(), errors: ["The ride is already over"], errorNames: ["rideOver"] };
    const { getByRole, container } = render(<Button {...cmd} caption="Done" />);
    expect(getByRole("alert").textContent).toBe("The ride is already over");
    expect(container.querySelector('[data-rr="error:rideOver"]')).toBeTruthy();
  });

  it("is the main action where the sheet says so", () => {
    const plain = render(<Button {...testCommand()} caption="Done" />).getByText("Done").closest("button")!.className;
    cleanup();
    const main = render(
      <MainAction.Provider value={true}>
        <Button {...testCommand()} caption="Done" />
      </MainAction.Provider>,
    ).getByText("Done").closest("button")!.className;
    expect(main).not.toBe(plain);
  });
});
