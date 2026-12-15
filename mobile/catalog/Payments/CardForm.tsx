// CardForm (Payments' own, contexts/Payments/primitives/card.rr) on the
// phone: a Stripe payment method for a card. In test mode the rider picks
// one of Stripe's test cards; Stripe's card field comes with the live
// setup, as on the web.
import { Pressable, Text, View } from "react-native";
import { labelProps, tokens } from "@tycheg/reasonr-mobile";
import { testCards } from "../../lib/cards";
import type { CardFormProps } from "../../types/Payments";

export default function CardForm({ value, onChange, error, rr }: CardFormProps) {
  const root = rr.root.testID as string;
  return (
    <View {...labelProps(rr.root)} style={{ gap: 6 }}>
      <Text style={{ color: tokens.muted, fontSize: 13 }}>Stripe test cards</Text>
      {testCards.map((c) => {
        const on = value === c.method;
        return (
          <Pressable key={c.method} testID={`${root}:${c.method}`} accessibilityLabel={`${root}:${c.method}`} accessibilityState={{ selected: on }}
            onPress={() => onChange(c.method)}
            style={{ borderWidth: on ? 2 : 1, borderColor: on ? tokens.text : tokens.line, borderRadius: 12, padding: 12 }}>
            <Text style={{ fontWeight: "600" }}>{c.label}</Text>
            <Text style={{ color: tokens.muted, fontSize: 13 }}>{c.note}</Text>
          </Pressable>
        );
      })}
      {error ? <Text style={{ color: tokens.danger }}>{String(error)}</Text> : null}
    </View>
  );
}
