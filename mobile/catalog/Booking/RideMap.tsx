// RideMap (Booking's own, contexts/Booking/primitives/ride.rr of the model)
// on the phone: the rider's map with the ride sheet over it, the web's
// Booking/RideMap.tsx. Without a ride the sheet holds the request (the
// nodes inside); with one, the ride as it goes: finding a driver, the car
// coming with its plate and minutes, the driver here, on the way, the
// summary or the cancellation, with the ride's actions under it.
import { useMemo, useState, type ReactNode } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { labelProps, tokens, useScreen, type Item } from "@tycheg/reasonr-mobile";
import type { RideMapProps, RideOption, Trip } from "../../types/Booking";
import { money } from "../../lib/money";
import { RideMapView } from "./mapview";
import { RideContext, type Point, type RideCtx } from "./ride";

/** The app's screen of calls (Telephony): the ride sheet's call button opens it. */
const callScreen = "Telephony.RiderCall";

/** The rider's profile (Riders): a new rider adds their name there. */
const profileScreen = "Riders.RiderAccount";

const point = (p?: { lat: number; lon: number } | null): Point | undefined => (p && (p.lat || p.lon) ? { lat: p.lat, lon: p.lon } : undefined);

function Button({ caption, onPress, tone = "plain", testID }: { caption: string; onPress(): void; tone?: "plain" | "main"; testID?: string }) {
  return (
    <Pressable testID={testID} accessibilityLabel={testID} accessibilityRole="button" onPress={onPress}
      style={{ backgroundColor: tone === "main" ? tokens.text : tokens.background, borderRadius: 24, paddingVertical: 12, alignItems: "center" }}>
      <Text style={{ color: tone === "main" ? "#fff" : tokens.text, fontWeight: "600" }}>{caption}</Text>
    </Pressable>
  );
}

/** A new rider is welcomed and asked for their name before the first ride. */
function Welcome() {
  const env = useScreen();
  if (!(profileScreen in (env.manifest.screens ?? {}))) return null;
  return (
    <View testID="trip:welcome" style={{ gap: 8, borderRadius: 16, backgroundColor: tokens.background, padding: 14, marginBottom: 12 }}>
      <Text style={{ fontSize: 16, fontWeight: "600" }}>Welcome to Fareline</Text>
      <Text style={{ color: tokens.muted }}>Add your name so your driver knows whom to pick up.</Text>
      <Button caption="Add your name" tone="main" onPress={() => env.navigate(profileScreen, {})} />
    </View>
  );
}

function Headline({ title, sub }: { title: ReactNode; sub?: ReactNode }) {
  return (
    <View style={{ gap: 2, flex: 1 }}>
      <Text testID="trip:title" style={{ fontSize: 22, fontWeight: "700", fontVariant: ["tabular-nums"] }}>{title}</Text>
      {sub ? <Text style={{ color: tokens.muted }}>{sub}</Text> : null}
    </View>
  );
}

/** The ride as it goes. */
function TripSheet({ trip, actions }: { trip: Trip; actions: Item[] }) {
  const env = useScreen();
  const status = String(trip.status);
  const moving = status === "assigned" || status === "arrived" || status === "onBoard";
  const canCall = moving && callScreen in (env.manifest.screens ?? {});
  const driver = String(trip.driver || "").replace(/^\d+\s+/, "");
  let head: ReactNode = null;
  switch (status) {
    case "booked":
      head = (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <ActivityIndicator />
          <Headline title="Finding your driver" sub={`${trip.className} · ${money(trip.fare)}`} />
        </View>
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
        <View style={{ alignItems: "center", gap: 6 }}>
          <Headline title="You've arrived" sub={trip.dropoff?.label} />
          <Text style={{ fontSize: 28, fontWeight: "700" }}>{money(trip.fare)}</Text>
          <Text style={{ color: tokens.muted }}>{trip.payBy === "card" ? "Charged to your card" : "Paid to the driver in cash"}</Text>
        </View>
      );
      break;
    case "cancelled":
      head = <Headline title="Ride cancelled" sub={trip.reason || undefined} />;
      break;
  }
  return (
    <View testID={"trip:" + status} style={{ gap: 14 }}>
      {head}
      {moving && (trip.car || trip.plate) ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: tokens.background, alignItems: "center", justifyContent: "center" }}>
            <Text style={{ fontWeight: "600" }}>{driver.slice(0, 1) || "?"}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: "600" }}>{driver}</Text>
            <Text style={{ color: tokens.muted }} numberOfLines={1}>{trip.car}</Text>
          </View>
          {trip.plate ? <Text style={{ fontWeight: "700", letterSpacing: 1, borderWidth: 1, borderColor: tokens.line, borderRadius: 6, paddingHorizontal: 6 }}>{trip.plate}</Text> : null}
        </View>
      ) : null}
      {canCall && <Button caption="Call" onPress={() => env.navigate(callScreen, {})} />}
      {actions.map((a) => <View key={a.key}>{a.node}</View>)}
    </View>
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
  const ctx = useMemo<RideCtx>(
    () => ({ setPoints: (pickup, dropoff) => setPointsState({ pickup, dropoff }), setCenterPin: (on) => setCenterPinState(() => on), classes, setClasses, values, setValues }),
    [classes, values],
  );
  const pickup = riding ? point(trip?.pickup) : points.pickup;
  const dropoff = riding ? point(trip?.dropoff) : points.dropoff;
  // The car is on the map while it comes and drives, not after.
  const moving = ["assigned", "arrived", "onBoard"].includes(String(trip?.status));
  const at = riding && moving && trip?.carFound ? point({ lat: trip.carLat, lon: trip.carLon }) : undefined;
  return (
    <RideContext.Provider value={ctx}>
      <View {...labelProps(p.rr.root)} style={{ height: 640, borderRadius: 16, overflow: "hidden" }}>
        <RideMapView pickup={pickup} dropoff={dropoff} car={at && { ...at, heading: trip?.carHeading ?? 0 }} centerPin={riding ? undefined : centerPin} bottom={sheet} />
        <View onLayout={(e) => setSheet(e.nativeEvent.layout.height)}
          style={{ position: "absolute", left: 0, right: 0, bottom: 0, maxHeight: "85%", backgroundColor: tokens.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 }}>
          <View style={{ alignSelf: "center", width: 40, height: 4, borderRadius: 2, backgroundColor: tokens.line, marginBottom: 12 }} />
          <ScrollView nestedScrollEnabled>
            {riding && trip ? (
              <TripSheet trip={trip} actions={p.actions ?? []} />
            ) : (
              <>
                {trip?.signedUp === false && <Welcome />}
                {p.children?.map((c) => <View key={c.key}>{c.node}</View>)}
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </RideContext.Provider>
  );
}
