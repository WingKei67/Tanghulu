# Tanghulu

A local, bilingual character creator built with React, TypeScript, Vite, Canvas 2D, WebGL and Web Audio. The toy runs entirely in the browser. All fruit and dessert artwork is procedural. Fonts and interface icons ship with the bundle.

## Run locally

Use Node.js 22.12 or newer with npm. From this directory run

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

Open [the local app](http://127.0.0.1:5173/) or the address Vite prints. Keep the same hostname and port to see the same local collection. For a production build use `npm run build`, then `npm run preview`.

## Play

- **Create** starts with a strawberry, mochi, taro paste and a smaller strawberry. Tap a topping to add it, including duplicates. The tray lists layers from bottom to top. Drag chips, use their × buttons, or open **Your stack** for up and down controls. **Reset** restores the starter. **Undo** keeps up to 50 changes for the session.
- **Fruit**, **Face** and **Personality** change the base, seven visual attributes and four binary traits. The personality affects breathing, sway, spring speed, squeeze expression and final pose. Switch between English and Simplified Chinese in the header.
- **Finish** celebrates and moves into **Squish**. Press, hold and pull different parts of the character. Crisp ingredients and Crispy personalities crack briefly and repair themselves. Sound is optional.
- **Collection** saves characters in local storage and accepts JSON files, pasted DNA or whole share links. Click a saved character to edit it. The current design also autosaves separately.
- **Breed** starts with the current design and a saved partner if available. Select either parent to replace it or import DNA. Inspect the odds, breed, tap the shell four times and scroll through the inheritance report. Save the baby before leaving the result. **Breed again** rolls a fresh seed.
- **Share** in Squish or after breeding copies a DNA link, exports JSON, or downloads a transparent PNG or 1080 × 1500 portrait card. A loopback URL works on the machine serving the app. For another local installation, paste the full link into Import DNA or send the JSON. No public hosting is configured.

## How it works

**DNA and names.** The renderer-independent engine is in `src/engine`. Version 1 fixes the catalog index order and feature order. The URL fragment contains a base64url byte string with the version, 32-bit seed, 16-bit generation, fruit, seven feature indices, four personality bits stored as bytes, then zero to ten ingredient indices. The parser checks the schema, ranges and canonical encoding. Character IDs are short display hashes. Saves use the full encoding for equality. Names read from base to tip. A seeded generator controls the randomizer, fruit details and breeding. The same DNA in the same build reproduces the resting design. Animation time, input and transient particles are separate.

**Rendering.** `renderer/fruit.ts`, `food.ts` and `paint.ts` compose paths, gradients, seeds, highlights, leaf crowns and facial features into transparent textures. `renderer/mesh.ts` maps each layer to its own 22 × 16 WebGL grid. Expressions swap the face texture and the eyes and cheeks move with the surface. The stage caches textures until the design changes, advances outside React and releases GPU resources on unmount. A simpler Canvas 2D fallback draws displaced tiles. `portrait.ts` composites the same layers at rest without sampling a moving frame.

**Physics.** `physics/stack.ts` integrates damped springs with steps no larger than 1/120 second and bounded displacement. A new layer accelerates toward its support. Impact sends successively weaker impulses down the stack. The material controls frequency, damping, compliance and width gain during compression. Every frame rebuilds the stack from the skewer up using current layer heights and overlap anchors. A local falloff around the pointer displaces nearby vertices, with weaker motion on adjacent layers. A separate camera spring adjusts the framing.

**Inheritance.** `engine/genetics.ts` exposes the probability settings and `breed(parentA, parentB, seed)`. Keep the ordered parents and the seed shown in the result to replay an event. Fruit rolls 45/45/10 and makeup 40/40/20 for A, B and mutation. Mutations select a different ordinary value. Eyes, other face features and each personality bit use independent 50/50 draws. The shell rolls a 1% Prism mutation and otherwise inherits from either parent. Repeated shared toppings are matched one to one. Each unmatched copy has a 50% chance before the cap. All shared copies get space first. A seeded shuffle selects overflow winners, then surviving A layers appear in order followed by unmatched B layers in order. Generation increments from the older parent and saturates at 65,535.

## Add a topping

1. Append a `food` entry to `src/engine/catalog.ts`. Supply an art key, both names, width, height, overlap and a material. For example, `food('lychee', 'Lychee Jelly', '荔枝冻', 210, 95, 25, 'jelly')`. Keep existing indices stable.
2. Add its drawing to `foodArt` in `src/renderer/food.ts` using a 200 × 100 coordinate space. Center the support near the top and bottom center. The same drawing supplies the tray, stage and exports. Use the icon flag for a different thumbnail proportion.
3. Tune the overlap with both narrow and wide neighbors. Existing materials work automatically. Add another material tuple only if it needs its own response. The editor grid wraps extra items. On changing existing indices or the serialized feature order, add a schema version and a migration first.
4. Run the tests and inspect a ten-layer stack. Keep art and configuration with the build for exact historical reproduction.

## Verification

```sh
npm test
npm run build
# With the dev server already running in another terminal
npx playwright install chromium
npm run test:browser
node tests/view.mjs
```

Set `CHROME_PATH` to an existing Chromium executable to skip installing a browser. The end-to-end test also accepts `APP_URL`. Screenshots and sample exports go in the ignored `test-results/` directory.

The 11 engine tests cover deterministic generation, IDs, bilingual ordering, invalid DNA, 16 personality categories, inheritance frequencies, forced mutations, duplicate layers, all stack heights, localized input, impacts, short taps and repeated recovery. Browser checks exercise editing, touch input, saving, sharing, imports, two reveals, mobile layout and console errors.

### Local results

The production build passed, all 11 tests passed and the browser flow completed without console errors or warnings. The browser run reproduced a transparent PNG byte for byte after reloading its share link. A 1.5-second ten-layer animation-frame sample averaged about 60 FPS in headless Chromium. This measures frame callbacks on the test machine. Device performance will vary.

The visual check script records desktop and phone screenshots plus a contact sheet of the base and all ten stack heights. See [desktop](test-results/tang1440.png), [phone](test-results/tang390.png), [stack heights](test-results/heights.png) and [sample export](test-results/tangcard.png) after running both browser scripts.

## Prototype limits

- The deformation approximates perceived volume with overlapping 2D surfaces. Extreme drags can distort fine details. It supports one active pointer.
- QA used desktop Chromium and touch emulation. Physical phones, Safari, Firefox, low-end devices and prolonged sessions still need profiling. The Canvas fallback is less smooth than WebGL.
- Local storage is per browser origin and can be cleared. There is no account, cloud sync, public link service or stored family tree. Keep JSON copies of favorites.
- The initial art library is deliberately small. Future work includes final artwork, more pose and sound variations, and playtesting to measure enjoyment.
