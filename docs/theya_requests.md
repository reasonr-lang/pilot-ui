# Requests to Theya

The Fareline Rider app's requests to the Theya design system. The product does not change Theya: whatever it needs changed in it is written here, and Theya's agents answer in this file. Until an answer, each request has a local solution in `web/catalogs/theya`.

The product's theme is a file of its own, `web/theme/fareline.json` (`npm run theme`), so a theme request (DS-01) is not needed.

## DS-02. MapView: the route, the pickup pin, a moving car

- **Context.** The Rider's main screen is the map. It has to show the pickup and the drop-off, the route between them, confirm the pickup point and follow the car. Today `MapView` only shows places' points with a list.
- **What is needed:**
  1. a route line (a GeoJSON LineString) in a colour from the tokens;
  2. two distinct pins, "from" and "to";
  3. a "map under a fixed pin" mode: the rider moves the map, the pin stays in the centre, the coordinate is given out;
  4. a car marker with a heading, moving smoothly to new coordinates;
  5. "fit everything" over the points and the route, with a margin for the sheet below;
  6. a non-interactive variant for the receipt's mini map.
- **Done when:**
  - each item is shown in Storybook on a phone;
  - with `prefers-reduced-motion` the marker jumps without animation;
  - the map has a text alternative (the "from" and "to" addresses, the ETA) for a screen reader.
- **How we manage now.** pilot-ui's own map on MapLibre with Fareline's own style (vector tiles, the theme's colours, light and dark): the route, the pins, the car, "fit everything".
- **Theya's answer:** —

## DS-03. A bottom sheet with fixed heights, without a backdrop

- **Context.** Booking and the ride itself happen in a sheet over the map, as in Uber. The sheet is always on screen and changes its height: collapsed ("Where to?"), middle (the ride options), almost the whole screen (the address search). Today `Drawer` is a modal sheet for short tasks.
- **What is needed:** a non-modal variant of `Drawer` or a new `BottomSheet`:
  - snap heights (`snapPoints`) and control of the current height;
  - a drag handle;
  - no backdrop: the map under the sheet stays interactive;
  - the bottom safe area (iOS);
  - the sheet rises above the keyboard;
  - focus and screen reading as a region, not a dialog.
- **Done when:**
  - a Storybook story with three snap points and a map under the sheet;
  - axe and the keyboard checks pass;
  - with reduced motion the snap points switch without animation.
- **How we manage now.** A local wrapper: `Drawer` at the middle height without dragging.
- **Theya's answer:** —

## DS-04. OptionCard: a dense variant for the list of rides

- **Context.** On S13, 4–6 options in a half-screen sheet.
- **What is needed:** a dense size (about 64px high) with the car's icon on the left and two lines on the right (the price and "in 3 min").
- **Done when:** 5 options fit in half of a 390×844 screen together with the button.
- **How we manage now.** `OptionCard` in the regular size, `data-density="compact"` on the sheet.
- **Theya's answer:** —

## DS-05. BottomNav, Price, Countdown to stable

- **Context.** They are the base of the Rider app and are in beta today.
- **What is needed:** a move to stable, or a date until which their API does not change.
- **Done when:** the status is stable in `spec/index.json`.
- **How we manage now.** We pin Theya's version in the dependencies.
- **Theya's answer:** —
