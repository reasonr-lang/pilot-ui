import { useLabel, useScreen } from "@reasonr/runtime";
import type { DateTimeProps } from "../../types";

/** A moment, in the record's zone when it has one. */
export default function DateTime({ value, zone, rr }: DateTimeProps) {
  const label = useLabel();
  const { manifest } = useScreen();
  if (zone && value) {
    const fmt = new Intl.DateTimeFormat(manifest?.lang || undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: zone });
    return <span {...rr.root}>{fmt.format(new Date(value))}</span>;
  }
  return <span {...rr.root}>{label("timestamp", value)}</span>;
}
