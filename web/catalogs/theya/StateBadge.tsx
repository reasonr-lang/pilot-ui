// A state as a badge: the first state is neutral, the last that is not a
// failure a success, a cancellation or a failure a danger, the rest in
// progress.
import { Badge } from "@theya/shadcn/ui/badge";
import { useLabel } from "@reasonr/runtime";
import { useValues } from "./values";
import type { StateBadgeProps } from "../../types";

const bad = /cancel|declin|fail|reject|block|expired|lapsed|removed|archived/i;

export default function StateBadge<E extends string>({ value, type, rr }: StateBadgeProps<E>) {
  const values = useValues(type);
  const label = useLabel();
  if (value === null || value === undefined) return null;
  // The last state that is not a failure is the success: a ride's
  // completed comes before its cancelled.
  const good = values.filter((v) => !bad.test(v.value));
  const i = good.findIndex((v) => v.value === value);
  const tone = bad.test(String(value)) ? "danger" : i === good.length - 1 && i > 0 ? "success" : i <= 0 ? "neutral" : "info";
  return <Badge {...rr.root} tone={tone as never}>{label(type, value)}</Badge>;
}
