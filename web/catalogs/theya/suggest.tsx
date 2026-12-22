// A text field with a list of found options under it: the options come
// from a search as the user types; a pick fills the field.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ListItem } from "@theya/shadcn/ui/list-item";
import { TextField } from "@theya/shadcn/ui/text-field";
import type { Attrs } from "@reasonr/runtime";

export interface Option {
  value: string;
  label: string;
}

export function useSearch<R>(find: (text: string) => Promise<R[] | undefined>, toOption: (r: R) => Option) {
  const [options, setOptions] = useState<Option[]>([]);
  const seq = useRef(0);
  const search = async (text: string) => {
    const n = ++seq.current;
    let rows: R[];
    try {
      rows = (await find(text)) ?? [];
    } catch {
      rows = []; // a search the caller may not run offers nothing
    }
    if (n === seq.current) setOptions(rows.map(toOption));
  };
  return { options, search, clear: () => setOptions([]) };
}

/** A field with its options listed under it while it has focus. */
export function SuggestField(p: {
  attrs: Attrs;
  text: string;
  placeholder?: string;
  leading?: ReactNode;
  error?: unknown;
  options: Option[];
  onText(text: string): void;
  onFocus?(): void;
  onPick(o: Option): void;
  autoFocus?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const away = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    addEventListener("mousedown", away);
    return () => removeEventListener("mousedown", away);
  }, []);
  return (
    <div ref={box} className="relative">
      <TextField widthSize="full"
        {...p.attrs}
        autoFocus={p.autoFocus}
        autoComplete="off"
        leftIcon={p.leading}
        placeholder={p.placeholder}
        error={p.error ? true : undefined}
        value={p.text}
        onFocus={() => {
          setOpen(true);
          p.onFocus?.();
        }}
        onChange={(e) => {
          setOpen(true);
          p.onText(e.target.value);
        }}
      />
      {open && p.options.length > 0 && (
        <div role="listbox" className="bg-[var(--color-bg-surface-bg-surface-overlay)] shadow-elevation-md absolute inset-x-0 top-full z-40 mt-1 max-h-72 overflow-auto rounded-lg py-1">
          {p.options.map((o) => (
            <ListItem
              key={o.value}
              role="option"
              size="sm"
              interactive
              title={o.label}
              onClick={() => {
                p.onPick(o);
                setOpen(false);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
