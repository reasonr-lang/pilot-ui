// What the ride sheet's parts share: the points on the map, the pin mode,
// the classes loaded for the request, the request's values — the web's
// Booking/ride.tsx on the phone.
import { createContext, useContext } from "react";
import type { RideOption } from "../../types/Booking";

export interface Point {
  lat: number;
  lon: number;
}

export interface RideCtx {
  /** The request's pickup and dropoff on the map. */
  setPoints(pickup?: Point, dropoff?: Point): void;
  /** The pin mode: the map moves under a fixed pin; none ends it. */
  setCenterPin(on?: (p: Point) => void): void;
  /** The classes the class options loaded, for the request's button. */
  classes: RideOption[];
  setClasses(c: RideOption[]): void;
  /** The request's values: the class options reload when the trip changes. */
  values: Record<string, unknown>;
  setValues(v: Record<string, unknown>): void;
}

export const RideContext = createContext<RideCtx | null>(null);

export const useRide = () => useContext(RideContext);
