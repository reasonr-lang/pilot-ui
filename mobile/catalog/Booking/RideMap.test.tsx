// The rider's map with the ride sheet: the request without a ride, the
// ride as it goes with one.
import { render, screen } from "@testing-library/react-native";
import { Text, View } from "react-native";

jest.mock("@maplibre/maplibre-react-native", () => {
  const { View: V } = jest.requireActual("react-native");
  const box = ({ children }: { children?: unknown }) => <V>{children as never}</V>;
  return { Map: box, Camera: () => null, GeoJSONSource: box, Layer: () => null, Marker: ({ id }: { id: string }) => <V testID={"pin:" + id} /> };
});

import { ScreenContext, type ScreenEnv } from "@tycheg/reasonr-mobile";
import RideMap from "./RideMap";
import { rr } from "../helpers";

const env = { manifest: { app: "Rider", lang: "en", screens: {} }, view: { types: {} }, navigate: jest.fn() } as unknown as ScreenEnv;
const at = (lat: number, lon: number, label: string) => ({ lat, lon, label });

describe("RideMap", () => {
  it("without a ride, holds the request", async () => {
    await render(<ScreenContext.Provider value={env}><RideMap loading={false} live rr={rr("R.Map")}>{[{ key: "1", node: <Text>the request</Text> }]}</RideMap></ScreenContext.Provider>);
    expect(screen.getByText("the request")).toBeTruthy();
  });

  it("with a ride coming, its minutes, the car and the pins", async () => {
    const trip = { rideId: "r1", status: "assigned", minutes: 4, pickup: at(30.27, -97.74, "Capitol"), dropoff: at(30.2, -97.67, "Airport"),
      driver: "12 Maria Lopez", car: "Toyota Prius", plate: "TX-123", carFound: true, carLat: 30.26, carLon: -97.73, carHeading: 90 };
    await render(<ScreenContext.Provider value={env}><RideMap data={trip as never} loading={false} live rr={rr("R.Map")} actions={[{ key: "a", node: <View testID="act" /> }]} /></ScreenContext.Provider>);
    expect(screen.getByText("4 min away")).toBeTruthy();
    expect(screen.getByText("Maria Lopez")).toBeTruthy();
    expect(screen.getByText("TX-123")).toBeTruthy();
    expect(screen.getByTestId("pin:car")).toBeTruthy();
    expect(screen.getByTestId("pin:pickup")).toBeTruthy();
    expect(screen.getByTestId("act")).toBeTruthy();
  });
});
