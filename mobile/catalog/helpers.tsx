// The props a primitive gets from the runtime in the catalog's tests: rr
// labels from the phone's host.
import { mobileHost, type RR } from "@reasonr/mobile";

export function rr(place: string): RR {
  const l = (s: string, v?: unknown) => mobileHost.label(s, v as never);
  return {
    root: l("place:" + place), submit: l("submit:" + place), open: l("open:" + place), more: l("more:" + place),
    input: (f) => l("input:" + place + "." + f), result: (v) => l("result:" + place, v), item: (row) => l("item:" + place + ":" + String((row as { id?: string }).id ?? "")),
    holds: () => l("holds:" + place), calls: (p) => l("call:" + place + "." + p),
  };
}
