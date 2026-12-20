// The catalog of the Fareline apps for phones: the pilot's own primitives
// over the standard catalog (@tycheg/reasonr-std-mobile), the web's own on
// React Native. reasonr-mobile manifest lists them for the engine's check.
import type { Registry } from "@tycheg/reasonr-mobile";
import { primitives as std } from "@tycheg/reasonr-std-mobile";
import AlertsPrompt from "./Booking/AlertsPrompt";
import ClassOptions from "./Booking/ClassOptions";
import RideMap from "./Booking/RideMap";
import RideRequest from "./Booking/RideRequest";
import RiderPayment from "./Booking/RiderPayment";
import LocationReport from "./LocationReport";
import Money from "./Money";
import CardForm from "./Payments/CardForm";
import DevicePushToken from "./DevicePushToken";

// A context's own primitive is registered by its full name (Booking.RideMap).
export const primitives: Registry = {
  ...std, LocationReport, Money, DevicePushToken,
  "Booking.AlertsPrompt": AlertsPrompt, "Booking.ClassOptions": ClassOptions, "Booking.RideMap": RideMap,
  "Booking.RideRequest": RideRequest, "Booking.RiderPayment": RiderPayment, "Payments.CardForm": CardForm,
};
