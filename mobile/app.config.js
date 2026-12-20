// The Fareline apps for phones: one build per app (APP=Driver, the default,
// or APP=Rider), each with its name, its deep link scheme and its id. The
// mobile driver opens either app's screens in either build.
const app = process.env.APP ?? process.env.EXPO_PUBLIC_APP ?? "Driver";
const apps = {
  Driver: { name: "Fareline Driver", scheme: "fareline-driver", id: "com.fareline.driver" },
  Rider: { name: "Fareline", scheme: "fareline", id: "com.fareline.rider" },
};
const a = apps[app];
if (!a) throw new Error(`APP: Driver or Rider, not ${app}`);

module.exports = {
  expo: {
    name: a.name,
    slug: "fareline-" + app.toLowerCase(),
    scheme: a.scheme,
    version: "0.7.11",
    orientation: "portrait",
    userInterfaceStyle: "light",
    extra: { app },
    android: { package: a.id },
    ios: { bundleIdentifier: a.id },
    plugins: [
      "@maplibre/maplibre-react-native",
      ["expo-location", {
        locationWhenInUsePermission: "Fareline shows where you are and reports it to dispatch on your shift.",
        locationAlwaysAndWhenInUsePermission: "On your shift Fareline reports your position to dispatch in the background.",
        isAndroidBackgroundLocationEnabled: true,
        isAndroidForegroundServiceEnabled: true,
      }],
      ["expo-image-picker", {
        cameraPermission: "Fareline takes photos of your license and ID for the office.",
        photosPermission: "Fareline sends photos of your license and ID to the office.",
      }],
    ],
  },
};
