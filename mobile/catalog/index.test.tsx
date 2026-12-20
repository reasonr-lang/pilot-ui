// The catalog: the pilot's own primitives over the standard one.
import { primitives as std } from "@tycheg/reasonr-std-mobile";
import { primitives } from ".";
import LocationReport from "./LocationReport";
import Money from "./Money";
import DevicePushToken from "./DevicePushToken";

jest.mock("expo-task-manager", () => ({ isTaskDefined: () => true, defineTask: jest.fn() }));
jest.mock("@maplibre/maplibre-react-native", () => ({}));

describe("the catalog", () => {
  it("has the pilot's own primitives over the standard ones", () => {
    expect(primitives.Money).toBe(Money);
    expect(primitives.DevicePushToken).toBe(DevicePushToken);
    expect(primitives.LocationReport).toBe(LocationReport);
    expect(primitives.Card).toBe(std.Card);
    expect(Object.keys(primitives)).toEqual(expect.arrayContaining(["Booking.RideMap", "Booking.RideRequest", "Booking.ClassOptions", "Booking.RiderPayment", "Booking.AlertsPrompt", "Payments.CardForm"]));
  });
});
