# Environment & prop bank
Reference code: `code/src/engine/kits/`. All sets are low-poly 3D with flat toon materials, procedural canvas textures (`code/src/engine/look/draw.ts`) and dark ink outlines.

## 1 · Corner grocery, 1930s (`kits/grocery/store.tsx`)
- Interior: striped wallpaper, wooden shelves full of cans/boxes/jars with labels, checkerboard tile floor (teal/cream), counter with cash register, pendant lamps, wall calendar ("DAY 1/2/3"), price tags, chalkboard, sacks (burlap), barrels, display window with the street behind.
- Front: awning with stripes, big shop sign ("GROCERY"), valance, door, display windows.
- Props: **shopping cart** (`Cart`: wire baskets, wheels, handle; sized to the cast with `CART_K`), wicker baskets with fruit, coins, light bulb ("idea"), workshop pegboard with tools, folding chair → cart build sequence, clock.
- Workshop corner: pegboard wall, workbench, tools, wood floor.

## 2 · 1930s downtown street (`kits/downtown/town.tsx`, `townData.ts`, `street.tsx`)
- A full block, both sides: 28 shop fronts with signs — bakery, hardware, barber shop, five & dime, cinema (RIALTO), tailor, hotels, bank, newspaper office, drug store, shoes, cafe, diner, laundry, books, music, toys, florist, insurance, garage… (brick red/yellow/dark or painted walls, awnings, blade signs, water tanks on roofs).
- Street: asphalt lanes, sidewalks, curbs, parking lanes, cross streets, end towers.
- Street furniture: lamp posts, fire hydrants, mailbox, bins, a street clock (`StreetClock`, settable hours).
- **Cars** (`Car`: colour, doors, driver, wheel spin) and **parking meters** (`Meter`: coin slot, flag, rise) + extras (table & chairs, light bulb, placards).
- Sky: day sky backdrop and a time-of-day switch (day / evening / night / indoor) in the original — basic version only in this kit.

## 3 · Space-station exercise module (`kits/station/station.tsx`, made for R21, 2026-12-02)
- Cutaway room open toward +z (camera side): back wall z = 3, floor y = 0, ceiling y = 3.2, side walls x = ±6, runs to z = 14. Keep camera elevation low (≤ 8°) on wide shots, or the ceiling hides faces.
- Cream quilted wall panels with blue-grey seams, velcro patches, yellow handrails, stowage bags, red cable run, ceiling light strips.
- Round window with Earth (limb, clouds, stars), a wall screen (`GymState.screen`: bone counter / machine list / subscribe + bell), a wall clock with settable hours (`clockH`).
- Machines, decks flush with the floor (people stay at y = 0): **treadmill** (scrolling belt, red bungee cords from the runner's hips, act `run`), **seatless bike** (flywheel; pedals follow the rider's feet, act `cycle`), **ARED** squat rack (guide columns, blue pistons, bar between the lifter's hands, act `squat`).
- Floating props: crate on a pointing finger, a dumbbell that drifts up after release, background water bubble + pen.
- Checkers: `stationSolids()` / `stationLogicSolids()`; cast `astro`, `astro2`, `astro3` (flight suits, plain star patch, no agency logo or flag).

## 4 · Modern office, three cutaway rooms (`kits/office/office.tsx`, made for R22, 2026-12-02)
- **Open-plan floor** (x -6..6): teal walls, deep blue carpet, a big city window on the back wall, 4 orange desks with side monitors, orange partitions, red-orange chairs, water cooler, plant, posters, a binder shelf, wall clock.
- **Tiny side room** (x 17.5..22.5): mustard-orange walls, purple-blue carpet, a small high window, two bare desks, wall clock, tally marks on the right wall, a teal door in the left wall (`doorOpen`, SUBSCRIBE sticky note `note`).
- **Boss office** (x 37..43): deep red walls and carpet, dark wood desk with a LABOUR LAW book, window, binder shelf, plant.
- Every room: darker upper walls and corners, warm window light patches on floors and walls. Looks best with `golden` light (long raking shadows); `MOOD` for cool / night-blue scenes.
- Story props via `OfficeState`: desk calendar (FRIDAY / MONDAY), dropping pay slip, family photo frames on a desk, the old man's newspaper + mug or a wiped-clean desk, clock hours.
- Desk tops 0.62 m; sit people with `seatOf(desk)` + `sit: true`. Checkers: `officeSolids()` / `officeLogicSolids()`.

## Palette (base, flat — not the premium light/grade)
| use | colours |
|---|---|
| ink (all outlines) | `#241726` |
| faces | `#fdf9f6` |
| warm oranges / reds | `#d0532f` `#c8432a` `#b2391f` `#f2992a` `#f2b234` |
| teals / blues | `#2f6f73` `#3f9a8c` `#3f8a86` `#2a5f9a` `#5b7fb5` `#3d4a66` |
| creams / neutrals | `#f4ead6` `#f2e3c0` `#fbf3e0` `#e8d8b0` `#efe0c0` |
| browns / wood | `#7a3b22` `#8a5a32` `#6b5240` `#4a2418` |
Rule: orange/warm vs teal/blue complementary scheme; medium brightness; never crushed blacks; the main story object is the most detailed and brightest thing.
