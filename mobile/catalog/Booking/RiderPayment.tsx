// RiderPayment (Booking's own, contexts/Booking/primitives/ride.rr of the
// model) on the phone: how the rider pays — in cash to the driver or by
// card. A business account's member books in the business portal.
import { Pressable, Text, View } from "react-native";
import { labelProps, tokens } from "@tycheg/reasonr-mobile";
import type { PayBy, RiderPaymentProps } from "../../types/Booking";

const ways: { value: PayBy; caption: string }[] = [
  { value: "cash" as PayBy, caption: "Cash" },
  { value: "card" as PayBy, caption: "Card" },
];

export default function RiderPayment({ value, onChange, rr }: RiderPaymentProps) {
  const root = rr.root.testID as string;
  return (
    <View {...labelProps(rr.root)} style={{ flexDirection: "row", gap: 6, backgroundColor: tokens.background, borderRadius: 20, padding: 4 }}>
      {ways.map((w) => {
        const on = value === w.value;
        return (
          <Pressable key={w.value} testID={`${root}:${w.value}`} accessibilityLabel={`${root}:${w.value}`} accessibilityState={{ selected: on }}
            onPress={() => onChange(w.value)} style={{ flex: 1, alignItems: "center", paddingVertical: 8, borderRadius: 16, backgroundColor: on ? tokens.card : "transparent" }}>
            <Text style={{ fontWeight: on ? "600" : "400" }}>{w.caption}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
