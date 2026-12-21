// RideMap (Booking's own, contexts/Booking/primitives/ride.rr of the model):
// the rider's map with the ride sheet. Without a ride the sheet holds the
// request (the nodes inside); with one, the ride as it goes: finding a
// driver, the car coming with its plate and minutes, the driver here, on the
// way, the summary or the cancellation, with the ride's actions under it.
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Avatar, AvatarFallback } from "@theya/shadcn/ui/avatar";
import { Badge } from "@theya/shadcn/ui/badge";
import { Button } from "@theya/shadcn/ui/button";
import { Spinner } from "@theya/shadcn/ui/spinner";
import { SuccessCheck } from "@theya/shadcn/ui/success-check";
import { Phone } from "iconoir-react";
import { useScreen, type Item } from "@reasonr/runtime";
import type { RideMapProps, RideOption, Trip } from "../../../types/Booking";
import { RideMapView, type Point } from "./mapview";
import { RideContext, type RideCtx } from "./ride";
import { money } from "../ui";
import { MainAction } from "../ui";

/** The app's screen of calls (Telephony): the ride sheet's call button opens it. */
const callScreen = "Telephony.RiderCall";

/** The rider's profile (Riders): a new rider adds their name there (S02). */
const profileScreen = "Riders.RiderAccount";

/** A new rider is welcomed and asked for their name before the first ride. */
function Welcome() {
  const env = useScreen();
  if (!(profileScreen in (env.manifest.screens ?? {}))) return null;
  return (
    <div className="mb-3 flex flex-col gap-2 rounded-[var(--size-border-radius-border-radius-3xl)] bg-[var(--color-bg-neutral-bg-neutral-subtle)] p-4" data-rr="trip:welcome">
      <p className="text-heading-xs">Welcome to Fareline</p>
      <p className="text-body-s text-[var(--color-text-text-subtle)]">Add your name so your driver knows whom to pick up.</p>
      <Button onClick={() => env.navigate(profileScreen, {})}>
        Add your name
      </Button>
    </div>
  );
}

const point = (p?: { lat: number; lon: number } | null): Point | undefined => (p && (p.lat || p.lon) ? { lat: p.lat, lon: p.lon } : undefined);

function Headline({ title, sub }: { title: ReactNode; sub?: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-heading-m rr-num" data-rr="trip:title">{title}</p>
      {sub && <p className="text-body-m text-[var(--color-text-text-subtle)]">{sub}</p>}
    </div>
  );
}

/** The ride as it goes. */
function TripSheet({ trip, actions }: { trip: Trip; actions: Item[] }) {
  const env = useScreen();
  const status = String(trip.status);
  const canCall = (status === "assigned" || status === "arrived" || status === "onBoard") && callScreen in (env.manifest.screens ?? {});
  const car = trip.car || trip.plate ? (
    <div className="flex items-center gap-3">
      <Avatar>
        <AvatarFallback>{String(trip.driver || "?").replace(/^\d+\s+/, "").slice(0, 1)}</AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-body-m font-semibold">{String(trip.driver).replace(/^\d+\s+/, "")}</span>
        <span className="text-body-s text-[var(--color-text-text-subtle)] truncate">{trip.car}</span>
      </div>
      {trip.plate && <Badge appearance="filled" tone="neutral" className="rr-num tracking-wider">{trip.plate}</Badge>}
    </div>
  ) : null;
  let head: ReactNode;
  switch (status) {
    case "booked":
      head = (
        <div className="flex items-center gap-3">
          <Spinner />
          <Headline title="Finding your driver" sub={`${trip.className} · ${money(trip.fare)}`} />
        </div>
      );
      break;
    case "assigned":
      head = <Headline title={trip.minutes != null ? `${trip.minutes} min away` : "Your driver is on the way"} sub={`Pickup at ${trip.pickup?.label ?? ""}`} />;
      break;
    case "arrived":
      head = <Headline title="Your driver is here" sub="Meet them at the pickup" />;
      break;
    case "onBoard":
      head = <Headline title={trip.minutes != null ? `${trip.minutes} min to go` : "On the way"} sub={`To ${trip.dropoff?.label ?? ""}`} />;
      break;
    case "completed":
      head = (
        <div className="flex flex-col items-center gap-2 py-2 text-center">
          <SuccessCheck />
          <Headline title="You've arrived" sub={trip.dropoff?.label} />
          <p className="text-heading-xl rr-num">{money(trip.fare)}</p>
          <p className="text-body-s text-[var(--color-text-text-subtle)]">{trip.payBy === "card" ? "Charged to your card" : "Paid to the driver in cash"}</p>
        </div>
      );
      break;
    case "cancelled":
      head = <Headline title="Ride cancelled" sub={trip.reason || undefined} />;
      break;
    default:
      head = null;
  }
  return (
    <div className="flex flex-col gap-4" data-rr={"trip:" + status}>
      {head}
      {(status === "assigned" || status === "arrived" || status === "onBoard") && car}
      {canCall && (
        <Button appearance="tonal" tone="neutral" fullWidth leftIcon={<Phone />} onClick={() => env.navigate(callScreen, {})}>
          Call
        </Button>
      )}
      <MainAction.Provider value={status === "completed" || status === "cancelled"}>
        {actions.map((a) => <div key={a.key}>{a.node}</div>)}
      </MainAction.Provider>
    </div>
  );
}

export default function RideMap(p: RideMapProps) {
  const trip = p.data;
  const riding = !!trip?.rideId;
  const [points, setPointsState] = useState<{ pickup?: Point; dropoff?: Point }>({});
  const [centerPin, setCenterPinState] = useState<((pt: Point) => void) | undefined>(undefined);
  const [classes, setClasses] = useState<RideOption[]>([]);
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [sheet, setSheet] = useState(260);
  const sheetBox = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sheetBox.current;
    if (!el || typeof ResizeObserver !== "function") return;
    const ro = new ResizeObserver(() => setSheet(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const ctx = useMemo<RideCtx>(
    () => ({
      setPoints: (pickup, dropoff) => setPointsState({ pickup, dropoff }),
      setCenterPin: (on) => setCenterPinState(() => on),
      classes,
      setClasses,
      values,
      setValues,
    }),
    [classes, values],
  );
  const pickup = riding ? point(trip?.pickup) : points.pickup;
  const dropoff = riding ? point(trip?.dropoff) : points.dropoff;
  // The car is on the map while it comes and drives, not after.
  const moving = ["assigned", "arrived", "onBoard"].includes(String(trip?.status));
  const at = riding && moving && trip?.carFound ? point({ lat: trip.carLat, lon: trip.carLon }) : undefined;
  const car = at && { ...at, heading: trip?.carHeading ?? 0 };
  return (
    <RideContext.Provider value={ctx}>
      <div {...p.rr.root} className="fixed inset-x-0 top-0 bottom-[calc(64px+env(safe-area-inset-bottom))] mx-auto max-w-[480px] overflow-hidden">
        <RideMapView pickup={pickup} dropoff={dropoff} car={car} centerPin={riding ? undefined : centerPin} bottom={sheet} />
        <div
          ref={sheetBox}
          className="bg-[var(--color-bg-surface-bg-surface)] shadow-elevation-md absolute inset-x-0 bottom-0 max-h-[85%] overflow-y-auto rounded-t-[var(--size-border-radius-border-radius-4xl)] px-4 pt-2 pb-4"
          role="region"
          aria-label={riding ? "Your ride" : "Where to"}
        >
          <div className="bg-[var(--color-border-border-subtle)] mx-auto mb-3 h-1 w-10 rounded-full" aria-hidden="true" />
          {riding && trip ? (
            <TripSheet trip={trip} actions={p.actions ?? []} />
          ) : (
            <>
              {trip?.signedUp === false && <Welcome />}
              {p.children?.map((c) => <div key={c.key}>{c.node}</div>)}
            </>
          )}
        </div>
      </div>
    </RideContext.Provider>
  );
}
