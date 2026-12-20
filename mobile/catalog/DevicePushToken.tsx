// DevicePushToken (primitives/push.rr of the model): the token this phone's
// notifications go to. Pushes to the stores' services wait for their
// accounts (plan 0044, M8): until then the phone keeps a token of its own,
// which the model's Push fake takes, as a browser without a push key does.
import { useEffect } from "react";
import { Text, View } from "react-native";
import { labelProps, randomUUID, tokens } from "@tycheg/reasonr-mobile";
import type { DevicePushTokenProps } from "../types";

let kept = "";

/** deviceToken is the phone's token, made once while the app runs. */
export function deviceToken(): string {
  kept ||= "phone-" + randomUUID().replace(/-/g, "").slice(0, 24);
  return kept;
}

export default function DevicePushToken({ value, onChange, error, rr }: DevicePushTokenProps) {
  useEffect(() => {
    // Only an untouched field asks the phone: an empty one set on purpose
    // stays empty (the engine says the token is required).
    if (value === undefined || value === null) onChange(deviceToken());
  }, [value, onChange]);
  return (
    <View {...labelProps(rr.root)}>
      <Text style={{ color: tokens.muted }}>{value ? `This phone: ${value.length > 24 ? value.slice(0, 24) + "…" : value}` : "Asking the phone for its token…"}</Text>
      {error ? <Text style={{ color: tokens.danger }}>{error}</Text> : null}
    </View>
  );
}
