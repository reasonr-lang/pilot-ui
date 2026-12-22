import { Badge } from "@theya/shadcn/ui/badge";
import { useLabel } from "@reasonr/runtime";
import type { TagProps } from "../../types";

export default function Tag<E extends string>({ value, type, rr }: TagProps<E>) {
  const label = useLabel();
  if (value === null || value === undefined) return null;
  return <Badge {...rr.root}>{label(type, value)}</Badge>;
}
