// Values of the model's enumerations with their labels, from the screen's types.
import { useLabel, useScreen } from "@reasonr/runtime";

/** The values of an enumeration type in order, each with its label. */
export function useValues(type?: string): { value: string; label: string }[] {
  const { view } = useScreen();
  const label = useLabel();
  const name = String(type ?? "").replace(/\?$/, "");
  return (view.types?.[name]?.values ?? []).map((v) => ({ value: v, label: label(name, v) }));
}
