# v2 plan

Goal: replace the fruit-on-a-stick with a chibi person whose hair is a packed cluster of fruit and dessert.

1. **Data and picker.** One library of 20 toppings with permanent numeric IDs (v1 ingredient indices keep
   their number, new ones are appended). DNA v2 holds 0-10 unique toppings plus skin, face shape, hair style
   and hair color. v1 bytes, links, JSON and local saves go through one `migrate` function.
2. **Character.** Draw head, hair, face and body as separate textures in one coordinate system
   (`engine/anatomy.ts`). The head is 60% of the height. Moods and makeup move to the new face.
3. **Cluster.** `engine/layout.ts` is a pure function of the DNA. Heroes, clumps and accents relax along
   the crown in back, middle and front layers. Flow toppings become one signed distance field with
   mixed color. `renderer/scene.ts` turns the layout into an ordered draw list used by both the live
   stage and the exports. Physics adds offsets that always decay to zero.
4. **Dependent features.** Breeding rules, preview, breakdown, exports, thumbnails, docs.

Each stage ends with tests, build, browser check, commit and push.
