// The rider app's sign-in on Theya: the phone number goes to the identity
// provider as the hint; back from it, the code the engine texted.
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { PhoneStep } from "@reasonr/runtime";
import SignIn from "./signin";

afterEach(cleanup);

const step = (over: Partial<PhoneStep> = {}): PhoneStep => ({ sent: true, phone: "+15125550101", start: vi.fn(), verify: vi.fn(), ...over });

describe("SignIn", () => {
  it("the number goes to the identity provider as the hint", () => {
    const signIn = vi.fn();
    const { getByRole, getByText } = render(<SignIn app="Rider" signIn={signIn} />);
    fireEvent.change(getByRole("textbox"), { target: { value: "+1 (512) 555-0101" } });
    fireEvent.click(getByText("Continue"));
    expect(signIn).toHaveBeenCalledWith("+15125550101");
  });

  it("back from the provider, the code goes to the engine", () => {
    const s = step();
    const { getByRole, getByText } = render(<SignIn app="Rider" signIn={vi.fn()} phone={s} />);
    getByText("Enter the code we texted to +15125550101");
    fireEvent.change(getByRole("textbox"), { target: { value: "00 00 00" } });
    fireEvent.click(getByText("Sign in"));
    expect(s.verify).toHaveBeenCalledWith("000000");
    fireEvent.click(getByText("Send a new code"));
    expect(s.start).toHaveBeenCalledWith("+15125550101");
  });

  it("a wrong code says so", () => {
    const { getByText } = render(<SignIn app="Rider" signIn={vi.fn()} phone={step({ error: "code" })} />);
    getByText("That code is not right. Check it and try again.");
  });

  it("without a number from the app, it asks the number and texts the code", () => {
    const s = step({ sent: false, phone: undefined });
    const { getByRole, getByText } = render(<SignIn app="Rider" signIn={vi.fn()} phone={s} />);
    fireEvent.change(getByRole("textbox"), { target: { value: "+15125550199" } });
    fireEvent.click(getByText("Continue"));
    expect(s.start).toHaveBeenCalledWith("+15125550199");
  });

  it("an expired sign-in starts again", () => {
    const signIn = vi.fn();
    const { getByText } = render(<SignIn app="Rider" signIn={signIn} phone={step({ error: "expired" })} />);
    fireEvent.click(getByText("Start again"));
    expect(signIn).toHaveBeenCalled();
  });
});
