// The rider app's sign-in (S01): the phone number, then the code. The
// number goes to the identity provider as the login hint; the provider
// brokers to the engine, which texts the code and brings the rider back
// here to give it (reasonr-auth plan 0035, phone): the rider never sees
// the provider's pages.
import { useState } from "react";
import { Button } from "@theya/shadcn/ui/button";
import { TextField } from "@theya/shadcn/ui/text-field";
import type { SignInProps } from "@reasonr/runtime";
import { useSystemTheme } from "./shell";

/** A phone number in international form: + and 8 to 15 digits. */
export const phoneOK = (s: string) => /^\+[0-9]{8,15}$/.test(s);

export default function SignIn({ signIn, phone: step }: SignInProps) {
  useSystemTheme();
  const [phone, setPhone] = useState(step?.phone ?? "+1");
  const [code, setCode] = useState("");
  const clean = phone.replace(/[\s()-]/g, "");
  const ok = phoneOK(clean);
  if (step?.error === "expired") {
    return (
      <main className="font-body mx-auto flex min-h-full max-w-[480px] flex-col gap-6 bg-[var(--color-bg-surface-bg-surface)] px-4 pt-16 pb-8 text-[var(--color-text-text)]">
        <p className="text-heading-l">Fareline</p>
        <p className="text-body-m">The sign-in has expired.</p>
        <Button fullWidth size="xl" onClick={() => signIn()}>
          Start again
        </Button>
      </main>
    );
  }
  if (step?.sent) {
    return (
      <main className="font-body mx-auto flex min-h-full max-w-[480px] flex-col gap-6 bg-[var(--color-bg-surface-bg-surface)] px-4 pt-16 pb-8 text-[var(--color-text-text)]">
        <p className="text-heading-l">Fareline</p>
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (code.length >= 4) void step.verify(code);
          }}
        >
          <label htmlFor="code" className="text-heading-m">
            Enter the code we texted to {step.phone}
          </label>
          <TextField
            id="code"
            widthSize="full"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          />
          {step.error === "code" && <p className="text-body-s text-[var(--color-text-text-danger)]">That code is not right. Check it and try again.</p>}
          <Button type="submit" fullWidth size="xl" disabled={code.length < 4}>
            Sign in
          </Button>
          <Button type="button" appearance="ghost" fullWidth onClick={() => step.phone && void step.start(step.phone)}>
            Send a new code
          </Button>
        </form>
      </main>
    );
  }
  return (
    <main className="font-body mx-auto flex min-h-full max-w-[480px] flex-col gap-6 bg-[var(--color-bg-surface-bg-surface)] px-4 pt-16 pb-8 text-[var(--color-text-text)]">
      <p className="text-heading-l">Fareline</p>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (ok) void (step ? step.start(clean) : signIn(clean));
        }}
      >
        <label htmlFor="phone" className="text-heading-m">
          What's your phone number?
        </label>
        <TextField
          id="phone"
          widthSize="full"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          autoFocus
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <p className="text-body-s text-[var(--color-text-text-subtle)]">We'll text you a code to sign in. Standard message rates may apply.</p>
        <Button type="submit" fullWidth size="xl" disabled={!ok}>
          Continue
        </Button>
      </form>
    </main>
  );
}
