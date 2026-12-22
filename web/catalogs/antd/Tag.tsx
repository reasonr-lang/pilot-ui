// Tag is the platform's own implementation of a catalog primitive: the
// Fareline enumeration values in color (the employee and invitation
// statuses). It overrides the standard catalog's Tag; the model layout does
// not change.
import { Tag as ATag } from "antd";
import { useLabel } from "@reasonr/runtime";
import type { TagProps } from "../../types";

const colors: Record<string, string> = {
  active: "green", dismissed: "default",
  open: "processing", accepted: "green", revoked: "default",
};

// type is the value type: by it the runtime finds the caption (texts).
export default function Tag({ value, rr, type }: TagProps<string> & { type?: string }) {
  const label = useLabel();
  if (value === null || value === undefined) return null;
  return <ATag {...rr.root} color={colors[value]}>{label(type, value)}</ATag>;
}
