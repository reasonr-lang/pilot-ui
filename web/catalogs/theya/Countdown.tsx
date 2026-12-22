// The time left to a moment, ticking, in digits of one width.
import { useEffect, useState } from "react";
import { useT } from "@reasonr/runtime";
import type { CountdownProps } from "../../types";

export function left(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

export default function Countdown({ value, rr }: CountdownProps) {
  const t = useT();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (!value) return null;
  const ms = new Date(value).getTime() - now;
  return (
    <span {...rr.root} className={"rr-num " + (ms <= 0 ? "text-[var(--color-text-text-danger)]" : "")}>
      {ms <= 0 ? t("overdue") : left(ms)}
    </span>
  );
}
