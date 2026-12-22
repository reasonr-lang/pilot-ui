// The values of an input's enumeration with their labels.
import { useScreen } from "@reasonr/runtime";

/** optional reports whether an input's type is T?: an empty one gives none. */
export const optional = (type: unknown) => /\?$/.test(String(type ?? ""));

export function useOptions(type: unknown): { value: string; label: string }[] {
  const env = useScreen();
  const name = String(type ?? "").replace(/^set<(.*)>\??$/, "$1").replace(/\?$/, "");
  const t = env.view.types?.[name];
  return (t?.values ?? []).map((v) => ({ value: v, label: t?.labels?.[v] ?? v }));
}
