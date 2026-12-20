# Pilot: UI

The UI developers' part: implementations of the model's own primitives. `web/` is React; `mobile/` is the Driver and Rider apps for phones on React Native (Expo), the same interfaces in `mobile/types`. The model ([pilot-model](https://github.com/tycheg/pilot-model)) is read, not edited: `make deps` checks out the version the primitives are built against (`MODEL` in the Makefile) into `.deps/pilot-model` and puts its modules into the module cache; `PILOT_MODEL=<a checkout>` takes another one.

Implementations are grouped by design system, a catalog each, and inside a catalog by bounded context: `<Primitive>.tsx` implements a shared primitive (the model's `src/primitives/` or the standard catalog), `<Context>/<Primitive>.tsx` a context's own (`Booking/RideMap.tsx` is `Booking.RideMap`). Every implementation has its `<Primitive>.test.tsx` and takes the props generated from the model.

| What | Where |
|---|---|
| `antd`: the catalog of the apps without their own (Office, Driver, Business) — the standard catalog's implementations on Ant Design and the platform's own | `web/catalogs/antd/` |
| Own `Tag` implementation: employee and invitation statuses in color; replaces the catalog primitive | `antd/Tag.tsx` |
| Own `PointInput` (`primitives/map.rr` of the model): a point chosen on the map (MapLibre GL, the app's tiles), such as a city's center or a base's place | `antd/PointInput.tsx`, `pointMap.tsx` |
| Own `DevicePushToken` (`primitives/push.rr`): the device's token for notifications — the browser's push subscription with the company's push key `VITE_PUSH_KEY` (a VAPID public key) and the app's service worker; without them a token the device keeps (`localStorage`), which the model's `Push` fake takes | `antd/DevicePushToken.tsx` |
| Payments' `CardForm`: a card for Stripe — in test mode one of Stripe's test cards | `antd/Payments/CardForm.tsx` |
| Telephony's `Softphone`: the agent's phone in the browser (JsSIP) — registered with the PBX over SIP on a WebSocket as the agent's extension, it answers the PBX's ring into the agent's conference over WebRTC. The PBX is `VITE_PBX_WS` (`ws://<the page's host>:5066`), the SIP domain `VITE_PBX_DOMAIN` (`fareline.local`) and the agents' password `VITE_PBX_PASSWORD` at build time; without a microphone it answers to listen | `antd/Telephony/Softphone.tsx` |
| `theya`: the Rider app's catalog on the Theya design system (`vendor/theya`, the `fareline` theme of `theme/`), the standard catalog's primitives and the shared own ones, its shell and sign-in screen | `web/catalogs/theya/` |
| Booking's rider map and ride sheet: `RideMap`, `RideRequest`, `ClassOptions`, `RiderPayment`, `AlertsPrompt` | `theya/Booking/` |
| Payments' `CardForm` on Theya | `theya/Payments/CardForm.tsx` |
| The apps for phones (plan 0044): the Driver app (the shift, the offer, the trip, the position reported in the background, the documents photographed) and the Rider app (the map with the ride sheet); one catalog over the standard mobile one: `LocationReport`, `Money`, `DevicePushToken`, Booking's `RideMap`, `RideRequest`, `ClassOptions`, `RiderPayment`, `AlertsPrompt` on MapLibre React Native, Payments' `CardForm`; `reasonr-mobile.json` lists them for the engine's check | `mobile/` |
| Own `LocationReport` (`primitives/location.rr`): the device's position for the driver's shift — the browser's while the page is open | `antd/LocationReport.tsx` |
| Primitive interfaces generated from the model (`reasonr build --ui-types`): `index.ts` (shared primitives, `PrimitiveProps`) and a file per bounded context (its types and its primitives' props under short names) | `web/types/` |

```sh
make tools deps     # reasonr and reasonrd of the released framework, the model of the pinned version
cd web && npm install
npm run types        # implementation interfaces from the model: types/
npm run typecheck    # implementations against the interfaces
npm test             # implementation tests (Vitest, jsdom)
npm run dev          # Vite with hot reload: apps and /ui/_primitives; the API is reasonrd dev on :8080
npm run build        # the UI build in web/dist with the reasonr-ui.json manifest; the platform puts it into the image
```

UI commands are `reasonr-ui` of the standard engine (package `@tycheg/reasonr-vite`): it owns the Vite and Vitest configurations, the page and the runtime entry point. `reasonr-ui` from PATH (`npm install -g @tycheg/reasonr-vite`) finds the UI build (`package.json` with `@tycheg/reasonr-vite` above or below), installs its packages if missing and runs its script: `reasonr-ui dev`, `test`, `types`, `typecheck`, `build`. `web/` holds `package.json` (its `"reasonr"` settings name the catalogs: `default` for the apps without their own, `apps` for the others, `types` for the interfaces), `tsconfig.json` (one `extends` line), the catalogs with tests and the generated `types/`. `npm run dev` proxies `/app`, `/api` and WebSocket to the engine (`--engine`, `http://localhost:8080` by default): run `reasonrd dev ../.deps/pilot-model/src` next to it (or `reasonrd dev --ui http://localhost:5173 …`, then `/ui/` opens from the engine too). The `/ui/_primitives` page shows own and catalog primitives for display and input on values of the model's types.

Until a primitive has an implementation, the automatic UI is drawn in its place.

`make check` runs what CI does: the interfaces from the model match the committed `types/`, typecheck, the tests and the build. A release is a tag `vX.Y.Z`: [pilot-platform](https://github.com/tycheg/pilot-platform) builds the UI of that version into its image.
