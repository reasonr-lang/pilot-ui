// ClassOptions (Booking's own, contexts/Booking/primitives/ride.rr of the
// model) on the phone, the web's Booking/ClassOptions.tsx: the classes as
// compact rows — the class and how soon a car comes, the fare on the right;
// the chosen one is outlined. They reload when the trip changes.
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { labelProps, tokens } from "@tycheg/reasonr-mobile";
import type { ClassOptionsProps, RideOption } from "../../types/Booking";
import { money } from "../../lib/money";
import { useRide } from "./ride";

export default function ClassOptions(p: ClassOptionsProps) {
  const ride = useRide();
  const [list, setList] = useState<RideOption[]>([]);
  const key = JSON.stringify(ride?.values ? [ride.values.pickupAddress, ride.values.dropoffAddress, ride.values.rideExtras, ride.values.pickupTime] : []);
  useEffect(() => {
    let stopped = false;
    p.options()
      .then((rows) => {
        if (stopped) return;
        setList(rows ?? []);
        ride?.setClasses(rows ?? []);
      })
      .catch(() => !stopped && setList([]));
    return () => {
      stopped = true;
    };
  }, [key]);
  const root = p.rr.root.testID as string;
  return (
    <View {...labelProps(p.rr.root)} accessibilityRole="radiogroup" style={{ gap: 4 }}>
      {list.map((c) => {
        const on = p.value === c.code;
        return (
          <Pressable key={c.code} testID={`${root}:${c.code}`} accessibilityLabel={`${root}:${c.code}`} accessibilityRole="radio"
            accessibilityState={{ checked: on }} onPress={() => p.onChange(c.code)}
            style={{ flexDirection: "row", alignItems: "center", gap: 12, height: 56, paddingHorizontal: 12, borderRadius: 16, borderWidth: 2,
              borderColor: on ? tokens.text : "transparent", backgroundColor: on ? tokens.background : "transparent" }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: "600" }}>{c.name}</Text>
              <Text style={{ color: tokens.muted, fontSize: 13 }}>{c.minutes != null ? `${c.minutes} min away` : "No cars near right now"}</Text>
            </View>
            <Text style={{ fontWeight: "700", fontVariant: ["tabular-nums"] }}>
              {c.fare != null ? money(c.fare) : ""}{Number(c.surge) > 1 ? ` ×${c.surge}` : ""}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
