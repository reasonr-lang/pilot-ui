// A Fareline app for phones: its screens served by the engine, drawn by the
// pilot's catalog. EXPO_PUBLIC_ENGINE is the engine's address
// (http://10.0.2.2:8080 from the Android emulator to reasonrd dev on the
// machine). In the engine's test mode, reasonrd test --driver mobile drives
// it through a deep link (fareline-driver://test?bridge=…).
import Constants from "expo-constants";
import * as ImagePicker from "expo-image-picker";
import { StatusBar } from "expo-status-bar";
import { Root } from "@tycheg/reasonr-mobile";
import { setPickFile } from "@tycheg/reasonr-std-mobile";
import { primitives } from "./catalog";

// The drivers' documents: a photo from the camera or the gallery.
setPickFile(async (from) => {
  const ask = from === "camera" ? ImagePicker.requestCameraPermissionsAsync : ImagePicker.requestMediaLibraryPermissionsAsync;
  if (!(await ask()).granted) return null;
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ["images"], quality: 0.8 };
  const r = from === "camera" ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  const a = r.canceled ? undefined : r.assets[0];
  if (!a) return null;
  return { uri: a.uri, name: a.fileName ?? `photo-${Date.now()}.jpg`, type: a.mimeType ?? "image/jpeg" };
});

const base = process.env.EXPO_PUBLIC_ENGINE ?? "http://10.0.2.2:8080";
const app = (Constants.expoConfig?.extra?.app as string | undefined) ?? "Driver";

export default function Main() {
  return (
    <>
      <Root base={base} app={app} primitives={primitives} />
      <StatusBar style="dark" />
    </>
  );
}
