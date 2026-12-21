// SuggestInput on Theya: free text with suggestions; a pick fills the field
// with the suggestion's key.
import { cleanup, fireEvent, render, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { testRR } from "@reasonr/vite/testing";
import SuggestInput from "./SuggestInput";

afterEach(cleanup);

interface Place {
  label: string;
}

const props = (onChange = vi.fn(), suggest = vi.fn((text: string) => Promise.resolve<Place[]>([{ label: `${text} Capitol` }, { label: `${text} Airport` }]))) => ({
  onChange,
  suggest,
  keyOf: (p: Place) => p.label,
  label: (p: Place) => p.label,
  rr: testRR(),
});

describe("SuggestInput", () => {
  it("typed text is the value, and the suggestions come for it", async () => {
    const p = props();
    const { container, findByRole } = render(<SuggestInput {...p} value="" />);
    fireEvent.change(container.querySelector("input")!, { target: { value: "Austin" } });
    expect(p.onChange).toHaveBeenCalledWith("Austin");
    expect(p.suggest).toHaveBeenCalledWith("Austin");
    expect(await findByRole("option", { name: "Austin Airport" })).toBeTruthy();
  });

  it("a pick fills the field with its key", async () => {
    const p = props();
    const { container, findByRole } = render(<SuggestInput {...p} value="" />);
    fireEvent.change(container.querySelector("input")!, { target: { value: "Austin" } });
    // A row's tap target is the button over it (Theya's ListItem).
    fireEvent.click(within(await findByRole("option", { name: "Austin Capitol" })).getByRole("button"));
    expect(p.onChange).toHaveBeenLastCalledWith("Austin Capitol");
  });

  it("blank text asks for nothing; emptied it is none", async () => {
    const p = props();
    const { container } = render(<SuggestInput {...p} value="x" />);
    fireEvent.change(container.querySelector("input")!, { target: { value: "" } });
    await waitFor(() => expect(p.onChange).toHaveBeenCalledWith(undefined));
    expect(p.suggest).not.toHaveBeenCalled();
  });
});
