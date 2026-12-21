// Card on Theya: a record's fields as terms and details — empty ones are
// not shown — with its actions under them; why the record is missing.
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { testItems, testRR } from "@reasonr/vite/testing";
import Card from "./Card";

afterEach(cleanup);

interface Rider {
  name: string;
  phone: string;
  email: string;
}

const fields = [
  { key: "1", label: "Name", field: "name", node: <span>Emma Moore</span> },
  { key: "2", label: "Phone", field: "phone", node: <span>+15125550140</span> },
  { key: "3", label: "Email", field: "email", node: <span>-</span> },
];

describe("Card", () => {
  it("shows the fields with values, not the empty ones; the actions under them", () => {
    const data: Rider = { name: "Emma Moore", phone: "+15125550140", email: "" };
    const { getByText, queryByText } = render(<Card data={data} loading={false} live={false} children={fields} actions={testItems({ edit: <button>Edit</button> })} rr={testRR()} />);
    expect(getByText("Name")).toBeTruthy();
    expect(getByText("Emma Moore")).toBeTruthy();
    expect(queryByText("Email")).toBeNull();
    expect(getByText("Edit")).toBeTruthy();
  });

  it("while loading it shows a placeholder, not the fields", () => {
    const { queryByText } = render(<Card<Rider> loading={true} live={false} children={fields} actions={[]} rr={testRR()} />);
    expect(queryByText("Name")).toBeNull();
  });

  it("why the record is missing, labeled by the error's name", () => {
    const { getByRole, container } = render(<Card<Rider> loading={false} live={false} errors={[{ name: "notFound", text: "No such rider" }]} children={fields} actions={[]} rr={testRR()} />);
    expect(getByRole("alert").textContent).toBe("No such rider");
    expect(container.querySelector('[data-rr="error:notFound"]')).toBeTruthy();
  });
});
