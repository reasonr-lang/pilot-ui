// The inputs of a form one under another, each with its label above it.
import { Label } from "@theya/shadcn/ui/label";
import type { Item } from "@reasonr/runtime";

export function Fieldset({ children }: { children?: Item[] }) {
  return (
    <div className="flex flex-col gap-4">
      {(children ?? []).map((f) => (
        <div key={f.key} className="flex flex-col gap-1.5">
          {f.label && <Label htmlFor={f.inputId}>{f.label}</Label>}
          {f.node}
        </div>
      ))}
    </div>
  );
}
