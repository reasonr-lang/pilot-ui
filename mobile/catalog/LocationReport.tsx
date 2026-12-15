// LocationReport (primitives/location.rr of the model): the phone's
// position for the command — Unit.Locate on the driver's shift. While it is
// shown the phone's location fills atLat and atLon and reports them, at
// most every half a minute; the reports go on in the background (the
// location task, a foreground service on Android) while the app lives. The
// driver can also enter them and report at once. While a UI test drives the
// app the phone's own reports wait (drivenByTest).
import { useEffect, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";
import { drivenByTest, labelProps, tokens } from "@tycheg/reasonr-mobile";
import type { LocationReportProps } from "../types";

/** every is the least time between two reports of the phone. */
export const every = 30_000;

/** task is the background location task's name. */
export const task = "fareline-location";

// The task runs in the app's JavaScript, in the background too: it hands
// the position to the primitive shown, if any.
let report: ((lat: number, lon: number) => void) | null = null;

/** located is the task's body: the newest of the positions it got. */
export function located({ data, error }: { data?: unknown; error?: unknown }) {
  if (error) return;
  const all = (data as { locations?: Location.LocationObject[] } | undefined)?.locations ?? [];
  const last = all[all.length - 1];
  if (last && report) report(last.coords.latitude, last.coords.longitude);
}

if (!TaskManager.isTaskDefined(task)) TaskManager.defineTask(task, async (body) => located(body));

export default function LocationReport({ submit, busy, errors, setValue, values, caption, children, rr }: LocationReportProps) {
  const [due, setDue] = useState(false);
  const [problem, setProblem] = useState("");
  const last = useRef(0);
  useEffect(() => {
    if (drivenByTest()) return;
    report = (lat, lon) => {
      if (Date.now() - last.current < every) return;
      last.current = Date.now();
      setValue("atLat", lat);
      setValue("atLon", lon);
      setDue(true);
    };
    let started = false;
    void (async () => {
      const fg = await Location.requestForegroundPermissionsAsync();
      if (fg.status !== "granted") return setProblem("The phone does not share its location");
      // The background asks after the foreground; without it the reports
      // go while the app is open.
      const bg = await Location.requestBackgroundPermissionsAsync().catch(() => ({ status: "denied" }));
      await Location.startLocationUpdatesAsync(task, {
        accuracy: Location.Accuracy.Balanced,
        timeInterval: every,
        distanceInterval: 25,
        foregroundService: bg.status === "granted"
          ? { notificationTitle: "On duty", notificationBody: "Fareline reports your position to dispatch" }
          : undefined,
      });
      started = true;
    })().catch((e) => setProblem(String((e as Error).message ?? e)));
    return () => {
      report = null;
      if (started) void Location.stopLocationUpdatesAsync(task).catch(() => {});
    };
  }, [setValue]);
  // The values set, the report goes: submit reads the form as rendered.
  useEffect(() => {
    if (!due) return;
    setDue(false);
    void submit();
  }, [due, values, submit]);
  return (
    <View {...labelProps(rr.root)} style={{ gap: 6 }}>
      {caption ? <Text style={{ color: tokens.muted }}>{caption}</Text> : null}
      {children.map((c) => <View key={c.key}>{c.node}</View>)}
      <Pressable {...labelProps(rr.submit)} accessibilityRole="button" disabled={busy} onPress={() => void submit()}
        style={{ borderWidth: 1, borderColor: tokens.line, borderRadius: 8, paddingVertical: 10, paddingHorizontal: 14, alignSelf: "flex-start" }}>
        <Text>Report now</Text>
      </Pressable>
      {problem ? <Text style={{ color: tokens.muted }}>{problem}</Text> : null}
      {errors.map((e, i) => <Text key={i} style={{ color: tokens.danger }}>{e}</Text>)}
    </View>
  );
}
