// RideRequest (Booking's own, contexts/Booking/primitives/ride.rr of the
// model): a ride's request in steps in the sheet over the map — "Where to?",
// the two addresses with their suggestions, then the ride: the pickup on the
// map (Change moves the map under a pin), the classes with their fares and
// how soon a car comes, how it is paid, the options folded away, and one
// button: Request <class>. Every input stays mounted (folded ones hidden),
// so a form filled from outside — a test, a pick of a saved place — shows
// its step.
import { useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@theya/shadcn/ui/button";
import { ListItem } from "@theya/shadcn/ui/list-item";
import { NavArrowDown, NavArrowLeft, NavArrowUp, Search } from "iconoir-react";
import { ScreenContext } from "@reasonr/runtime";
import { useRide } from "./ride";
import type { Point } from "./mapview";
import type { RideRequestProps } from "../../../types/Booking";
import { Errors } from "../ui";

type Step = "start" | "search" | "ride" | "pin";

/** The fields the ride step shows by itself; the rest fold into the options. */
const main = ["vehicleClass", "paidBy"];

const geolocate = (): Promise<Point | null> =>
  new Promise((done) => {
    if (!("geolocation" in navigator)) return done(null);
    navigator.geolocation.getCurrentPosition(
      (p) => done({ lat: p.coords.latitude, lon: p.coords.longitude }),
      () => done(null),
      { timeout: 5000, maximumAge: 60_000 },
    );
  });

/** The rider's profile: a booking before signing up leads there. */
const profileScreen = "Riders.RiderAccount";

export default function RideRequest(p: RideRequestProps) {
  const ride = useRide();
  // The screen, if any (tests render the request alone).
  const env = useContext(ScreenContext);
  const signUp = p.errorNames.includes("signUpFirst") && profileScreen in (env?.manifest?.screens ?? {});
  const values = p.values;
  const pickup = (values.pickupAddress as string) ?? "";
  const dropoff = (values.dropoffAddress as string) ?? "";
  const both = !!pickup.trim() && !!dropoff.trim();
  const [chosen, setChosen] = useState<Step>("start");
  const [options, setOptions] = useState(false);
  // An address makes it the ride step, unless the rider is searching or
  // moving the pin: a form filled from outside (a test, a saved place)
  // shows its ride and its button; the engine answers what is missing.
  const step: Step =
    chosen === "search" || chosen === "pin" ? chosen : pickup.trim() || dropoff.trim() ? "ride" : chosen === "ride" ? "search" : "start";
  const fields = Object.fromEntries(p.children.map((c) => [c.field ?? c.key, c]));
  const place = (name: string): ReactNode => fields[name]?.node;

  // The values for the class options, which reload when the trip changes.
  const key = JSON.stringify([pickup, dropoff, values.rideExtras, values.pickupTime]);
  useEffect(() => ride?.setValues(values), [key]);

  // The addresses' points for the map.
  const seq = useRef(0);
  useEffect(() => {
    const n = ++seq.current;
    const find = async (text: string): Promise<Point | undefined> => {
      if (!text.trim()) return undefined;
      try {
        const found = (await p.places(text)) ?? [];
        return found[0] ? { lat: found[0].lat, lon: found[0].lon } : undefined;
      } catch {
        return undefined;
      }
    };
    void Promise.all([find(pickup), find(dropoff)]).then(([a, b]) => n === seq.current && ride?.setPoints(a, b));
  }, [pickup, dropoff]);

  // The pin: the map moves under it, and its point becomes the pickup.
  useEffect(() => {
    if (step !== "pin") {
      ride?.setCenterPin(undefined);
      return;
    }
    ride?.setCenterPin(async (pt) => {
      try {
        const at = (await p.placeAt(pt.lat, pt.lon)) ?? [];
        if (at[0]?.label) p.setValue("pickupAddress", at[0].label);
      } catch {
        // off the map: the pickup stays
      }
    });
    return () => ride?.setCenterPin(undefined);
  }, [step]);

  // "Where to?" starts from where the rider is, if the device tells.
  const begin = async () => {
    setChosen("search");
    if (pickup) return;
    const here = await geolocate();
    if (!here) return;
    try {
      const at = (await p.placeAt(here.lat, here.lon)) ?? [];
      if (at[0]?.label && !values.pickupAddress) p.setValue("pickupAddress", at[0].label);
    } catch {
      // no address there: the rider types it
    }
  };

  const className = ride?.classes.find((c) => c.code === values.vehicleClass)?.name;
  const ahead = !!values.pickupTime;
  const label = `${ahead ? "Schedule" : "Request"}${className ? " " + className : ""}`;

  return (
    <div {...p.rr.root} className="flex flex-col gap-3" data-rr-step={step}>
      {step === "start" && (
        <button
          type="button"
          onClick={() => void begin()}
          className="bg-[var(--color-bg-neutral-bg-neutral-subtle)] text-heading-s flex h-14 w-full items-center gap-3 rounded-[var(--size-border-radius-border-radius-3xl)] px-4 text-start"
        >
          <Search aria-hidden="true" />
          Where to?
        </button>
      )}

      <div className={step === "search" ? "flex flex-col gap-3" : "hidden"}>
        <div className="flex items-center gap-2">
          {both && (
            <Button appearance="ghost" iconOnly aria-label="Back" onClick={() => setChosen("ride")}>
              <NavArrowLeft />
            </Button>
          )}
          <h2 className="text-heading-s">Plan your ride</h2>
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-body-s text-[var(--color-text-text-subtle)]">Pickup</span>
          {place("pickupAddress")}
          <span className="text-body-s text-[var(--color-text-text-subtle)]">Where to?</span>
          {place("dropoffAddress")}
        </div>
        {both && (
          <Button fullWidth size="lg" onClick={() => setChosen("ride")}>
            Done
          </Button>
        )}
      </div>

      {step === "pin" && (
        <div className="flex flex-col gap-3">
          <h2 className="text-heading-s">Move the map to your pickup</h2>
          <p className="text-body-m">{pickup}</p>
          <Button fullWidth size="lg" onClick={() => setChosen("ride")}>
            Confirm pickup
          </Button>
        </div>
      )}

      <div className={step === "ride" ? "flex flex-col gap-3" : "hidden"}>
        <ListItem
          size="sm"
          interactive
          title={<span className="truncate">{pickup}</span>}
          description={<span className="truncate">to {dropoff}</span>}
          trailing={
            // The row's own button covers its text, not the trailing part.
            <Button appearance="ghost" size="sm" onClick={() => setChosen("search")}>
              Change
            </Button>
          }
          onClick={() => setChosen("search")}
        />
        <button type="button" className="text-body-s text-[var(--color-text-text-link)] self-start" onClick={() => setChosen("pin")}>
          Adjust the pickup on the map
        </button>
        {place("vehicleClass")}
        {place("paidBy")}
      </div>

      {/* The options: when, extras, a note, a promo code, points. */}
      <div className={step === "ride" ? "flex flex-col gap-3" : "hidden"}>
        <Button
          appearance="ghost"
          tone="neutral"
          rightIcon={options ? <NavArrowUp /> : <NavArrowDown />}
          onClick={() => setOptions((o) => !o)}
          className="self-start"
        >
          {options ? "Fewer options" : "Schedule, extras, promo"}
        </Button>
        <div className={options ? "flex flex-col gap-4" : "hidden"}>
          {p.children
            .filter((c) => !main.includes(c.field ?? "") && c.field !== "pickupAddress" && c.field !== "dropoffAddress")
            .map((c) => (
              <div key={c.key} className="flex flex-col gap-1.5">
                {c.label && <span className="text-body-s text-[var(--color-text-text-subtle)]">{c.label}</span>}
                {c.node}
              </div>
            ))}
        </div>
      </div>

      <div className={step === "ride" ? "flex flex-col gap-2" : "hidden"}>
        <Errors errors={p.errors} names={p.errorNames} />
        {signUp && (
          <Button appearance="tonal" tone="neutral" fullWidth onClick={() => env?.navigate(profileScreen, {})}>
            Create your profile
          </Button>
        )}
        <Button fullWidth size="xl" loading={p.busy} {...p.rr.submit} onClick={() => void p.submit()}>
          {label}
        </Button>
      </div>
    </div>
  );
}
