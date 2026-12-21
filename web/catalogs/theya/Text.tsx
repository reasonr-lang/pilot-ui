import { useLabel } from "@reasonr/runtime";
import type { TextProps } from "../../types";

export default function Text<T>({ value, type, rr }: TextProps<T>) {
  const label = useLabel();
  return <span {...rr.root}>{label(type, value)}</span>;
}
