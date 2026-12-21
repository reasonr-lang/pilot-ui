// Now or later: empty is now; later picks a day (today and the next six)
// and a time on a 15-minute step, the past left out.
import { ToggleGroup, ToggleGroupItem } from "@theya/shadcn/ui/toggle-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@theya/shadcn/ui/select";
import { useState } from "react";
import { locale, useLang, useT } from "@reasonr/runtime";
import type { WhenInputProps } from "../../types";

const step = 15;

function firstSlot(now: Date, lead = step): Date {
  const t = new Date(now.getTime() + lead * 60_000);
  t.setSeconds(0, 0);
  const m = t.getMinutes();
  if (m % step) t.setMinutes(m + step - (m % step));
  return t;
}

function dayStart(days: number): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d;
}

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
const iso = (d: Date) => d.toISOString().replace(/\.\d{3}Z$/, "Z");

function slots(day: Date, now: Date): Date[] {
  const out: Date[] = [];
  const first = firstSlot(now);
  for (let m = 0; m < 24 * 60; m += step) {
    const t = new Date(day.getTime() + m * 60_000);
    if (t >= first) out.push(t);
  }
  return out;
}

export default function WhenInput({ value, onChange, rr }: WhenInputProps) {
  const t = useT();
  const { lang } = useLang();
  const [later, setLater] = useState(!!value);
  const at = value ? new Date(value) : null;
  const now = new Date();
  const days = Array.from({ length: 7 }, (_, i) => dayStart(i));
  if (at && !days.some((d) => sameDay(d, at))) days.push(new Date(at.getFullYear(), at.getMonth(), at.getDate()));
  const day = at ? days.find((d) => sameDay(d, at)) ?? days[0] : days[0];
  const dayFmt = new Intl.DateTimeFormat(locale(lang), { weekday: "short", day: "numeric", month: "short" });
  const timeFmt = new Intl.DateTimeFormat(locale(lang), { hour: "numeric", minute: "2-digit" });
  const times = slots(day, now);
  if (at && !times.some((x) => x.getTime() === at.getTime())) times.unshift(at);
  return (
    <div {...rr.root} className="flex flex-col gap-3">
      <ToggleGroup
        type="single"
        data-rr="when:mode"
        value={later ? "later" : "now"}
        onValueChange={(v: string) => {
          if (!v) return;
          const l = v === "later";
          setLater(l);
          onChange(l ? iso(firstSlot(now, 30)) : undefined);
        }}
        className="w-full"
      >
        <ToggleGroupItem value="now" className="flex-1">{t("now")}</ToggleGroupItem>
        <ToggleGroupItem value="later" className="flex-1">{t("later")}</ToggleGroupItem>
      </ToggleGroup>
      {later && (
        <div className="flex gap-2">
          <Select
            value={String(days.indexOf(day))}
            onValueChange={(v) => {
              const d = days[Number(v)];
              const keep = at ? new Date(d.getFullYear(), d.getMonth(), d.getDate(), at.getHours(), at.getMinutes()) : null;
              const options = slots(d, now);
              onChange(iso(keep && keep >= firstSlot(now) ? keep : options[0] ?? firstSlot(now)));
            }}
          >
            <SelectTrigger data-rr="when:day" widthSize="full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {days.map((d, i) => (
                <SelectItem key={i} value={String(i)}>
                  {i === 0 ? t("today") : i === 1 ? t("tomorrow") : dayFmt.format(d)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={at ? String(at.getTime()) : undefined} onValueChange={(v) => onChange(iso(new Date(Number(v))))}>
            <SelectTrigger data-rr="when:time" widthSize="full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {times.map((x) => (
                <SelectItem key={x.getTime()} value={String(x.getTime())}>
                  {timeFmt.format(x)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
}
