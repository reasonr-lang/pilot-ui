// EntityPicker on Theya: a record chosen by searching — all of them when
// the field opens, the matching ones as the user types; the chosen one
// shows by its label, and its key is the value.
import { cleanup, fireEvent, render, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { testRR } from "@reasonr/vite/testing";
import EntityPicker from "./EntityPicker";

afterEach(cleanup);

interface Card {
  cardId: string;
  name: string;
}

const cards: Card[] = [
  { cardId: "c1", name: "Visa •••• 4242" },
  { cardId: "c2", name: "Mastercard •••• 4444" },
];

const props = (onChange = vi.fn()) => ({
  onChange,
  search: vi.fn((text: string) => Promise.resolve(cards.filter((c) => c.name.toLowerCase().includes(text.toLowerCase())))),
  keyOf: (c: Card) => c.cardId,
  label: (c: Card) => c.name,
  rr: testRR(),
});

describe("EntityPicker", () => {
  it("opening the field lists all; a pick passes the record's key", async () => {
    const p = props();
    const { container, findByRole } = render(<EntityPicker {...p} />);
    fireEvent.focus(container.querySelector("input")!);
    expect(p.search).toHaveBeenCalledWith("");
    // A row's tap target is the button over it (Theya's ListItem).
    fireEvent.click(within(await findByRole("option", { name: "Mastercard •••• 4444" })).getByRole("button"));
    expect(p.onChange).toHaveBeenCalledWith("c2");
  });

  it("typing narrows the list", async () => {
    const p = props();
    const { container, findByRole, queryByRole } = render(<EntityPicker {...p} />);
    fireEvent.change(container.querySelector("input")!, { target: { value: "visa" } });
    expect(await findByRole("option", { name: "Visa •••• 4242" })).toBeTruthy();
    expect(queryByRole("option", { name: "Mastercard •••• 4444" })).toBeNull();
  });

  it("a chosen record shows by its label", async () => {
    const p = props();
    const { container, findByDisplayValue } = render(<EntityPicker {...p} value="c1" />);
    expect(await findByDisplayValue("Visa •••• 4242")).toBe(container.querySelector("input"));
  });
});
