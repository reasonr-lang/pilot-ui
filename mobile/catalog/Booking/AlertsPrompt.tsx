// AlertsPrompt (Booking's own, contexts/Booking/primitives/ride.rr of the
// model) on the phone, the web's Booking/AlertsPrompt.tsx: the ride
// sheet's offer to hear of the driver on this phone once a ride is booked.
// Turn on sends the phone's token (the token input stays mounted, hidden,
// and fills itself); Not now says where to turn alerts on later and does
// not ask again while the app runs.
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { labelProps, tokens } from "@tycheg/reasonr-mobile";
import type { AlertsPromptProps } from "../../types/Booking";

let declinedHere = false;

/** forget makes the prompt ask again (a new sign-in, a test). */
export function forget() {
  declinedHere = false;
}

export default function AlertsPrompt(p: AlertsPromptProps) {
  const [declined, setDeclined] = useState(declinedHere);
  const [justNow, setJustNow] = useState(false);
  const inputs = <View style={{ display: "none" }}>{p.children.map((c) => <View key={c.key}>{c.node}</View>)}</View>;
  if (declined && !justNow) return <View {...labelProps(p.rr.root)} style={{ display: "none" }}>{inputs}</View>;
  if (justNow) {
    return (
      <View {...labelProps(p.rr.root)}>
        {inputs}
        <Text style={{ color: tokens.muted, fontSize: 13 }}>No alerts on this phone. You can turn them on in Account → Notifications.</Text>
      </View>
    );
  }
  return (
    <View {...labelProps(p.rr.root)} style={{ gap: 10, borderRadius: 16, backgroundColor: tokens.background, padding: 14 }}>
      {inputs}
      <Text style={{ fontSize: 16, fontWeight: "600" }}>Know when your driver arrives</Text>
      <Text style={{ color: tokens.muted }}>We'll send a notification to this phone when the driver is on the way and at the pickup.</Text>
      {p.errors.map((e, i) => <Text key={i} style={{ color: tokens.danger }}>{e}</Text>)}
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Pressable accessibilityRole="button" onPress={() => { declinedHere = true; setDeclined(true); setJustNow(true); }}
          style={{ flex: 1, alignItems: "center", paddingVertical: 10 }}>
          <Text>Not now</Text>
        </Pressable>
        <Pressable {...labelProps(p.rr.submit)} accessibilityRole="button" disabled={p.busy} onPress={() => void p.submit()}
          style={{ flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: 20, backgroundColor: tokens.text }}>
          <Text style={{ color: "#fff", fontWeight: "600" }}>Turn on</Text>
        </Pressable>
      </View>
    </View>
  );
}
