// Money (primitives/money.rr of the model): an amount in dollars, always
// with its currency, in digits of one width — the web's Money on the phone.
import { Text } from "react-native";
import { labelProps, tokens } from "@tycheg/reasonr-mobile";
import type { MoneyProps } from "../types";

import { money } from "../lib/money";

export { money };

export default function Money({ value, rr }: MoneyProps) {
  if (value === null || value === undefined || value === "") return null;
  return <Text {...labelProps(rr.root)} style={{ fontSize: 16, fontVariant: ["tabular-nums"], color: tokens.text }}>{money(value)}</Text>;
}
