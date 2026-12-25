// Fareline's Softphone: registered as the agent's extension while the desk
// is open, it answers the PBX's ring by itself.
import { act, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { primitives as std } from "@reasonr/std-ui";
import own from "virtual:reasonr/primitives";
import type { RR } from "@reasonr/runtime";
import Softphone, { pbxConfig, type UAFactory } from "./Softphone";

const rr: RR = { root: { "data-rr": "x" }, submit: {}, open: {}, more: {}, input: () => ({}), result: () => ({}), item: () => ({}), holds: () => ({}), calls: () => ({}) };

type Handler = (e: Record<string, unknown>) => void;

/** A UA that records what the softphone does and lets the test ring it. */
function fakeUA() {
  const handlers: Record<string, Handler> = {};
  const ua = {
    config: null as unknown,
    started: false,
    stopped: false,
    on: (ev: string, f: Handler) => {
      handlers[ev] = f;
    },
    start: () => {
      ua.started = true;
      handlers.registered?.({});
    },
    stop: () => {
      ua.stopped = true;
    },
    ring: () => {
      const sh: Record<string, Handler> = {};
      const session = {
        direction: "incoming",
        answered: null as unknown,
        answer: (o: unknown) => {
          session.answered = o;
          sh.confirmed?.({});
        },
        terminate: vi.fn(),
        mute: vi.fn(),
        unmute: vi.fn(),
        isEstablished: () => true,
        isEnded: () => false,
        on: (ev: string, f: Handler) => {
          sh[ev] = f;
        },
      };
      handlers.newRTCSession?.({ session });
      return session;
    },
  };
  const make: UAFactory = async (cfg) => {
    ua.config = cfg;
    return ua as never;
  };
  return { ua, make };
}

type Desk = { extension: string; desk: string };
const props = (d: Desk, make: UAFactory) => ({
  data: d,
  loading: false,
  extension: (r: Desk) => r.extension,
  desk: (r: Desk) => r.desk,
  rr,
  make,
});

describe("Fareline Softphone", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("is Telephony' own primitive: in the registry by its full name", () => {
    expect(std.Softphone).toBeUndefined();
    expect({ ...std, ...own }["Telephony.Softphone"]).toBe(Softphone);
  });

  it("reaches the PBX on the page's host by default", () => {
    expect(pbxConfig({ hostname: "office.fareline.test", protocol: "https:" })).toEqual({
      ws: "wss://office.fareline.test:5066",
      domain: "fareline.local",
      password: "fareline",
    });
    expect(pbxConfig({ hostname: "localhost", protocol: "http:" }).ws).toBe("ws://localhost:5066");
  });

  it("registers as the agent's extension and answers the PBX's ring", async () => {
    vi.stubGlobal("navigator", { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [] }) } });
    const { ua, make } = fakeUA();
    const { getByText } = render(<Softphone {...props({ extension: "1001", desk: "starting" }, make)} />);
    await waitFor(() => getByText("Softphone ready"));
    expect(ua.config).toMatchObject({ uri: "sip:1001@fareline.local", password: "fareline" });
    let session: ReturnType<typeof ua.ring> | undefined;
    act(() => {
      session = ua.ring();
    });
    await waitFor(() => getByText("Softphone in the conference"));
    expect(session?.answered).toMatchObject({ mediaConstraints: { audio: true, video: false } });
  });

  it("without a microphone it answers to listen and says so", async () => {
    vi.stubGlobal("navigator", { mediaDevices: { getUserMedia: async () => Promise.reject(new Error("denied")) } });
    const { ua, make } = fakeUA();
    const { getByText } = render(<Softphone {...props({ extension: "1001", desk: "starting" }, make)} />);
    await waitFor(() => getByText("Softphone ready"));
    let session: ReturnType<typeof ua.ring> | undefined;
    act(() => {
      session = ua.ring();
    });
    await waitFor(() => getByText(/No microphone/));
    expect(session?.answered).toMatchObject({ mediaConstraints: { audio: false } });
  });

  it("is ready before the shift starts, for the PBX to ring it", async () => {
    const { make } = fakeUA();
    const { getByText } = render(<Softphone {...props({ extension: "1001", desk: "offline" }, make)} />);
    await waitFor(() => getByText("Softphone ready"));
  });

  it("an agent without an extension has none, and it unregisters when the desk closes", async () => {
    const { ua, make } = fakeUA();
    const { getByText, rerender, unmount } = render(<Softphone {...props({ extension: "", desk: "offline" }, make)} />);
    await waitFor(() => getByText("No softphone"));
    rerender(<Softphone {...props({ extension: "1001", desk: "offline" }, make)} />);
    await waitFor(() => getByText("Softphone ready"));
    unmount();
    expect(ua.stopped).toBe(true);
  });
});
