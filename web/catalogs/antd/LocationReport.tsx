// LocationReport is Fareline's own primitive (primitives/location.rr of the
// model): the device's position for the command (Unit.Locate on the
// driver's shift). The browser's location fills atLat and atLon as it moves
// and reports them, at most every half a minute, while the page is open;
// the driver can also enter them and report at once. While a UI test drives
// the app the browser's own reports wait (drivenByTest).
import { Button, Space, Typography } from "antd";
import { useEffect, useRef, useState } from "react";
import { drivenByTest } from "@tycheg/reasonr-runtime";
import type { LocationReportProps } from "../../types";

/** every is the least time between two reports of the device. */
export const every = 30_000;

export default function LocationReport({ submit, busy, errors, setValue, values, caption, children, rr }: LocationReportProps) {
  const [due, setDue] = useState(false);
  const last = useRef(0);
  useEffect(() => {
    if (drivenByTest() || typeof navigator === "undefined" || !navigator.geolocation) return;
    const id = navigator.geolocation.watchPosition((p) => {
      if (Date.now() - last.current < every) return;
      last.current = Date.now();
      setValue("atLat", p.coords.latitude);
      setValue("atLon", p.coords.longitude);
      setDue(true);
    });
    return () => navigator.geolocation.clearWatch(id);
  }, [setValue]);
  // The values set, the report goes: submit reads the form as rendered.
  useEffect(() => {
    if (!due) return;
    setDue(false);
    void submit();
  }, [due, values, submit]);
  return (
    <Space direction="vertical" {...rr.root}>
      {caption && <Typography.Text type="secondary">{caption}</Typography.Text>}
      {children.map((c) => <div key={c.key}>{c.node}</div>)}
      <Button {...rr.submit} loading={busy} onClick={() => void submit()}>Report now</Button>
      {errors.map((e, i) => <Typography.Text key={i} type="danger">{e}</Typography.Text>)}
    </Space>
  );
}
