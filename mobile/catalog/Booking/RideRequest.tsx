// RideRequest (Booking's own, contexts/Booking/primitives/ride.rr of the
// model) on the phone, the web's Booking/RideRequest.tsx: a ride's request
// in steps in the sheet over the map — "Where to?", the two addresses with
// their suggestions, then the ride: the pickup on the map (the map moves
// under a pin), the classes with their fares, how it is paid, the options
// folded away, and one button: Request <class>. Every input stays mounted
// (folded ones hidden), so a form filled from outside — a test, a pick of a
// saved place — shows its step.
import { useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import * as Location from "expo-location";
import { labelProps, ScreenContext, tokens } from "@tycheg/reasonr-mobile";
import type { RideRequestProps } from "../../types/Booking";
import { useRide, type Point } from "./ride";

type Step = "start" | "search" | "ride" | "pin";

/** The fields the ride step shows by itself; the rest fold into the options. */
const main = ["vehicleClass", "paidBy"];

/** The rider's profile: a booking before signing up leads there. */
const profileScreen = "Riders.RiderAccount";

async function here(): Promise<Point | null> {
  try {
    if ((await Location.requestForegroundPermissionsAsync()).status !== "granted") return null;
    const p = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    return { lat: p.coords.latitude, lon: p.coords.longitude };
  } catch {
    return null;
  }
}

function Button({ caption, onPress, main: big, rr, disabled }: { caption: string; onPress(): void; main?: boolean; rr?: Record<string, unknown>; disabled?: boolean }) {
  return (
    <Pressable {...rr} accessibilityRole="button" disabled={disabled} onPress={onPress}
      style={{ backgroundColor: big ? tokens.text : tokens.background, borderRadius: 24, paddingVertical: big ? 16 : 10, paddingHorizontal: 14, alignItems: "center", opacity: disabled ? 0.6 : 1 }}>
      <Text style={{ color: big ? "#fff" : tokens.text, fontWeight: "600", fontSize: big ? 17 : 15 }}>{caption}</Text>
    </Pressable>
  );
}

const shown = (on: boolean) => (on ? undefined : { display: "none" as const });

export default function RideRequest(p: RideRequestProps) {
  const ride = useRide();
  const env = useContext(ScreenContext);
  const signUp = p.errorNames.includes("signUpFirst") && profileScreen in (env?.manifest?.screens ?? {});
  const values = p.values;
  const pickup = (values.pickupAddress as string) ?? "";
  const dropoff = (values.dropoffAddress as string) ?? "";
  const both = !!pickup.trim() && !!dropoff.trim();
  const [chosen, setChosen] = useState<Step>("start");
  const [options, setOptions] = useState(false);
  const step: Step =
    chosen === "search" || chosen === "pin" ? chosen : pickup.trim() || dropoff.trim() ? "ride" : chosen === "ride" ? "search" : "start";
  const fields = Object.fromEntries(p.children.map((c) => [c.field ?? c.key, c]));
  const place = (name: string): ReactNode => fields[name]?.node;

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

  // "Where to?" starts from where the rider is, if the phone tells.
  const begin = async () => {
    setChosen("search");
    if (pickup) return;
    const at = await here();
    if (!at) return;
    try {
      const found = (await p.placeAt(at.lat, at.lon)) ?? [];
      if (found[0]?.label && !values.pickupAddress) p.setValue("pickupAddress", found[0].label);
    } catch {
      // no address there: the rider types it
    }
  };

  const className = ride?.classes.find((c) => c.code === values.vehicleClass)?.name;
  const label = `${values.pickupTime ? "Schedule" : "Request"}${className ? " " + className : ""}`;
  const muted = { color: tokens.muted, fontSize: 13 };

  return (
    <View {...labelProps(p.rr.root)} style={{ gap: 12 }}>
      {step === "start" && (
        <Pressable testID="ride:start" accessibilityLabel="ride:start" onPress={() => void begin()}
          style={{ backgroundColor: tokens.background, borderRadius: 24, height: 56, justifyContent: "center", paddingHorizontal: 16 }}>
          <Text style={{ fontSize: 18, fontWeight: "600" }}>Where to?</Text>
        </Pressable>
      )}

      <View style={[{ gap: 10 }, shown(step === "search")]}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          {both && <Button caption="‹" onPress={() => setChosen("ride")} />}
          <Text style={{ fontSize: 18, fontWeight: "600" }}>Plan your ride</Text>
        </View>
        <Text style={muted}>Pickup</Text>
        {place("pickupAddress")}
        <Text style={muted}>Where to?</Text>
        {place("dropoffAddress")}
        {both && <Button caption="Done" main onPress={() => setChosen("ride")} />}
      </View>

      {step === "pin" && (
        <View style={{ gap: 10 }}>
          <Text style={{ fontSize: 18, fontWeight: "600" }}>Move the map to your pickup</Text>
          <Text>{pickup}</Text>
          <Button caption="Confirm pickup" main onPress={() => setChosen("ride")} />
        </View>
      )}

      <View style={[{ gap: 10 }, shown(step === "ride")]}>
        <Pressable onPress={() => setChosen("search")} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={{ fontWeight: "600" }}>{pickup}</Text>
            <Text numberOfLines={1} style={muted}>to {dropoff}</Text>
          </View>
          <Text style={{ color: tokens.accent }}>Change</Text>
        </Pressable>
        <Pressable onPress={() => setChosen("pin")}><Text style={{ color: tokens.accent, fontSize: 13 }}>Adjust the pickup on the map</Text></Pressable>
        {place("vehicleClass")}
        {place("paidBy")}
        <Pressable onPress={() => setOptions((o) => !o)}>
          <Text style={{ color: tokens.muted }}>{options ? "Fewer options ▴" : "Schedule, extras, promo ▾"}</Text>
        </Pressable>
        <View style={[{ gap: 12 }, shown(options)]}>
          {p.children
            .filter((c) => !main.includes(c.field ?? "") && c.field !== "pickupAddress" && c.field !== "dropoffAddress")
            .map((c) => (
              <View key={c.key} style={{ gap: 4 }}>
                {c.label ? <Text style={muted}>{c.label}</Text> : null}
                {c.node}
              </View>
            ))}
        </View>
        {p.errors.map((e, i) => (
          <Text key={i} {...labelProps(p.errorNames[i] ? { testID: "error:" + p.errorNames[i], accessibilityLabel: "error:" + p.errorNames[i] } : undefined)}
            style={{ color: tokens.danger }}>{e}</Text>
        ))}
        {signUp && <Button caption="Create your profile" onPress={() => env?.navigate(profileScreen, {})} />}
        <Button caption={label} main rr={labelProps(p.rr.submit)} disabled={p.busy} onPress={() => void p.submit()} />
      </View>
    </View>
  );
}
