// The rider app's shell on Theya (pilot-ui catalog "theya"): a phone layout —
// the screen with the bottom navigation, messages as toasts at the top.
// The Fareline theme (data-brand) follows the system's light or dark mode.
// On a wide screen the app stays a phone-wide column.
import { useEffect, type ReactNode } from "react";
import type { ShellProps } from "@reasonr/runtime";
import "./theya.css";

/** The Fareline theme on the page, light or dark as the system is, followed live. */
export function useSystemTheme() {
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-brand", "fareline");
    const q = typeof matchMedia === "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
    const apply = () => root.setAttribute("data-theme", q?.matches ? "dark" : "light");
    apply();
    q?.addEventListener?.("change", apply);
    return () => q?.removeEventListener?.("change", apply);
  }, []);
}

export default function Shell({ title, user, menu, messages, content, onLogout }: ShellProps) {
  useSystemTheme();
  useEffect(() => {
    document.title = title;
  }, [title]);
  return (
    <div className="bg-[var(--color-bg-surface-bg-surface)] text-[var(--color-text-text)] font-body mx-auto flex min-h-full max-w-[480px] flex-col">
      {/* The signed-in user and signing out, for the shell's contract (UI tests read data-rr="user"). */}
      <span data-rr="user" className="sr-only">{user}</span>
      <button data-rr="shell:logout" className="sr-only" onClick={onLogout}>Sign out</button>
      <div data-rr="toasts" className="pointer-events-none fixed inset-x-4 top-3 z-50 mx-auto flex max-w-[448px] flex-col gap-2">
        {messages as ReactNode}
      </div>
      <main className="flex-1 pb-[calc(64px+env(safe-area-inset-bottom))]">{content as ReactNode}</main>
      {menu as ReactNode}
    </div>
  );
}
