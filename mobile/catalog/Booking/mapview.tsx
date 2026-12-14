// The rider's map on MapLibre React Native in the Fareline style (the web's
// lib/mapstyle.ts): the pickup and the dropoff pins, the line between them,
// the car with its heading, a pin fixed in the center while the rider moves
// the map under it; the camera fits what there is above the sheet.
import { View } from "react-native";
import { Camera, GeoJSONSource, Layer, Map, Marker } from "@maplibre/maplibre-react-native";
import { farelineStyle } from "../../lib/mapstyle";
import type { Point } from "./ride";

/** The car: where it is and which way it goes, degrees from north. */
export interface Car extends Point {
  heading: number;
}

export interface MapState {
  pickup?: Point;
  dropoff?: Point;
  car?: Car;
  /** The pin stays in the center while the rider moves the map: the point it ends at. */
  centerPin?: (p: Point) => void;
  /** The height of the sheet over the map, kept clear when fitting. */
  bottom: number;
}

/** Austin downtown: where the map starts before anything is known. */
export const start: Point = { lat: 30.2672, lon: -97.7431 };

const style = farelineStyle("light");

function Pin({ round }: { round: boolean }) {
  return <View style={{ width: 18, height: 18, borderRadius: round ? 9 : 2, backgroundColor: "#111", borderWidth: 3, borderColor: "#fff" }} />;
}

/** bounds is the box around the points, west south east north. */
export function bounds(points: Point[]): [number, number, number, number] | undefined {
  if (points.length < 2) return undefined;
  const lons = points.map((p) => p.lon);
  const lats = points.map((p) => p.lat);
  return [Math.min(...lons), Math.min(...lats), Math.max(...lons), Math.max(...lats)];
}

export function RideMapView({ pickup, dropoff, car, centerPin, bottom }: MapState) {
  const points = [pickup, dropoff, car].filter((p): p is Point => !!p);
  const box = bounds(points);
  const one = points[0] ?? start;
  const padding = { top: 48, left: 48, right: 48, bottom: bottom + 32 };
  return (
    <View style={{ flex: 1 }} accessible={false}>
      <Map style={{ flex: 1 }} mapStyle={style} attribution={false}
        onRegionDidChange={(e) => {
          const [lon, lat] = e.nativeEvent.center;
          if (centerPin && e.nativeEvent.userInteraction) centerPin({ lat, lon });
        }}>
        {box
          ? <Camera bounds={box} padding={padding} duration={400} />
          : <Camera center={[one.lon, one.lat]} zoom={14} padding={padding} duration={400} />}
        {pickup && dropoff && (
          <GeoJSONSource id="route" data={{ type: "LineString", coordinates: [[pickup.lon, pickup.lat], [dropoff.lon, dropoff.lat]] }}>
            <Layer id="route" type="line" paint={{ "line-color": "#111111", "line-width": 4, "line-dasharray": [1, 1.5] }} />
          </GeoJSONSource>
        )}
        {pickup && <Marker id="pickup" lngLat={[pickup.lon, pickup.lat]}><Pin round /></Marker>}
        {dropoff && <Marker id="dropoff" lngLat={[dropoff.lon, dropoff.lat]}><Pin round={false} /></Marker>}
        {car && (
          <Marker id="car" lngLat={[car.lon, car.lat]}>
            <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: "#111", borderWidth: 2, borderColor: "#fff", transform: [{ rotate: `${car.heading}deg` }], alignItems: "center" }}>
              <View style={{ width: 0, height: 0, borderLeftWidth: 6, borderRightWidth: 6, borderBottomWidth: 10, borderLeftColor: "transparent", borderRightColor: "transparent", borderBottomColor: "#fff", marginTop: 3 }} />
            </View>
          </Marker>
        )}
      </Map>
      {centerPin && (
        <View pointerEvents="none" style={{ position: "absolute", left: "50%", marginLeft: -9, bottom: bottom + 120 }}>
          <Pin round />
        </View>
      )}
    </View>
  );
}
