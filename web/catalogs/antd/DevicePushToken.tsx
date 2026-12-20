// DevicePushToken is Fareline's own primitive (primitives/push.rr of the model):
// the token the device's notifications go to. With the company's push key
// (the engine's ingress.ui.push_key, else the build's VITE_PUSH_KEY) and
// the app's service worker it is
// the browser's push subscription; without them, in test mode, a token the
// device keeps, which the Push fake takes. The store apps give their own.
import { Space, Typography } from "antd";
import { useContext, useEffect, useState } from "react";
import type { DevicePushTokenProps } from "../../types";
import { deviceToken, pushKey, subscription } from "../../lib/device";
import { ScreenContext } from "@tycheg/reasonr-runtime";

export { deviceToken, storageKey } from "../../lib/device";

export default function DevicePushToken({ value, onChange, error, rr }: DevicePushTokenProps) {
  const [problem, setProblem] = useState("");
  const screen = useContext(ScreenContext);
  useEffect(() => {
    // Only an untouched field asks the device: an empty one set on purpose
    // stays empty (the engine says the token is required).
    if (value !== undefined && value !== null) return;
    let stopped = false;
    subscription(pushKey(screen?.manifest))
      .catch((err: unknown) => {
        setProblem(`The browser did not subscribe: ${String(err)}`);
        return null;
      })
      .then((sub) => {
        if (!stopped) onChange(sub ?? deviceToken());
      });
    return () => {
      stopped = true;
    };
  }, [value, onChange]);
  return (
    <Space direction="vertical" {...rr.root}>
      <Typography.Text type="secondary" {...rr.input("value")}>
        {value ? `This device: ${value.length > 24 ? value.slice(0, 24) + "…" : value}` : "Asking the device for its token…"}
      </Typography.Text>
      {problem && <Typography.Text type="warning">{problem}</Typography.Text>}
      {error && <Typography.Text type="danger">{error}</Typography.Text>}
    </Space>
  );
}
