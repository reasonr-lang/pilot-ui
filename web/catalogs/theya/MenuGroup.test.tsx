// MenuGroup on Theya: Menu draws a group as one tab; in place the group
// shows its screens' links.
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { testItems, testRR } from "@reasonr/vite/testing";
import MenuGroup from "./MenuGroup";

afterEach(cleanup);

describe("MenuGroup", () => {
  it("shows its screens' links in place", () => {
    const { getByText } = render(<MenuGroup collapsed={false} children={testItems({ Profile: <a href="#p">Profile</a>, Cards: <a href="#c">Cards</a> })} rr={testRR()} />);
    expect(getByText("Profile")).toBeTruthy();
    expect(getByText("Cards")).toBeTruthy();
  });
});
