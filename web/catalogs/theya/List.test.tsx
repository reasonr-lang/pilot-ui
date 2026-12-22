// List on Theya: a query's rows — the first field the title, the last at
// the end, the others under the title; an empty list says why by its
// query; More reads on.
import { cleanup, fireEvent, render, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { testRR } from "@reasonr/vite/testing";
import type { Node, Page, RowItem } from "@reasonr/runtime";
import List from "./List";

afterEach(cleanup);

interface Ride {
  rideId: string;
  dropoff: string;
  when: string;
  fare: string;
}

const col = (field: keyof Ride): RowItem<Ride> => ({ key: field, field, render: (r) => <span>{r[field]}</span> });
const columns = [col("dropoff"), col("when"), col("fare")];
const rides: Ride[] = [
  { rideId: "r1", dropoff: "Austin Airport", when: "Dec 5", fare: "$27.96" },
  { rideId: "r2", dropoff: "Texas Capitol", when: "Dec 4", fare: "$12.40" },
];
const page = (items: Ride[], next: string | null = null): Page<Ride> => ({ items, next }) as Page<Ride>;
const myRides = { id: 1, kind: "primitive", bind: { type: "Booking.Ride", method: "MyRides" } } as unknown as Node;

// A layout without Filters and RowActions: the runtime passes no such parts.
const base = { loading: false, live: false, loadMore: vi.fn(), hasMore: false, children: columns, rr: testRR() };

describe("List", () => {
  it("a row: the title, the line under it, the amount at the end; labeled for UI tests", () => {
    const { container, getByText } = render(<List {...base} data={page(rides)} />);
    expect(getByText("Austin Airport")).toBeTruthy();
    expect(getByText("Dec 5")).toBeTruthy();
    expect(getByText("$27.96")).toBeTruthy();
    expect(container.querySelectorAll('[data-rr^="item:"]').length).toBe(2);
  });

  it("filters and row actions show when the layout has them", () => {
    const filters = [{ key: "f", label: "Status", node: <select aria-label="Status" /> }];
    const rowActions: RowItem<Ride>[] = [{ key: "a", render: (r) => <button>Receipt {r.rideId}</button> }];
    const { getByLabelText, getByText } = render(<List {...base} data={rides} filters={filters} rowActions={rowActions} />);
    expect(getByLabelText("Status")).toBeTruthy();
    expect(getByText("Receipt r2")).toBeTruthy();
  });

  it("a tap opens the row", () => {
    const onOpen = vi.fn();
    const { container } = render(<List {...base} data={rides} onOpen={onOpen} />);
    fireEvent.click(within(container.querySelectorAll<HTMLElement>('[data-rr^="item:"]')[1]).getByRole("button"));
    expect(onOpen).toHaveBeenCalledWith(rides[1]);
  });

  it("an empty list of the rider's rides says why and what to do", () => {
    const { getByText } = render(<List {...base} data={page([])} node={myRides} />);
    expect(getByText("No rides yet")).toBeTruthy();
  });

  it("More reads on while there is more", () => {
    const loadMore = vi.fn();
    const { container } = render(<List {...base} data={page(rides, "c2")} hasMore={true} loadMore={loadMore} />);
    fireEvent.click(container.querySelector('[data-rr="more"]')!);
    expect(loadMore).toHaveBeenCalledTimes(1);
  });

  it("why the rows are missing instead of an empty list", () => {
    const { getByRole, queryByText } = render(<List {...base} data={page([])} node={myRides} errors={[{ name: "signUpFirst", text: "Sign up first" }]} />);
    expect(getByRole("alert").textContent).toBe("Sign up first");
    expect(queryByText("No rides yet")).toBeNull();
  });
});
