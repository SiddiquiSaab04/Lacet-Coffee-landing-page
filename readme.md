# Lacet Coffee

An immersive storefront for a fictional coffee brand. *Lacet* is French for a hairpin bend, and the zigzag that
runs through the packaging, the navigation, the page transitions and the story is that road.

## Run it

```
npm install
npm run dev
npm run build      # type-checks, then builds to dist/
npm run preview
```

Add `?calm` to the address to see the reduced-motion version, or `?no3d` for the version without WebGL.

## How it fits together

| Path | What it does |
| --- | --- |
| `src/data/products.ts` | Names, prices, copy, scene colours and bag artwork for all nine flavours. Start here. |
| `src/lib/journey.ts` | The scroll journey. Scenes place `ToneMark` (background) and `PoseMark` (3D position) markers; the two fixed layers read them. |
| `src/components/Backdrop.tsx` | Shader that moves between colours as a liquid, a fold or a bloom. |
| `src/components/Pinned.tsx` | A pinned scene: one sheet behind the 3D canvas, one in front. |
| `src/three/` | The cup, bag, beans and steam. Bag labels are drawn from the product data. |
| `src/scenes/` | One file per scene, in page order: Hero, Origin, Collection, Statement, Temperature, Story, Finale. |
| `src/scenes/entrances.ts` | A different arrival for each drink. |
| `src/lib/services.ts` | Newsletter and checkout. **Both are stubs**, see below. |

To add a flavour, add an entry to `products` (and an entrance if you want a unique one).

## Before launch

- `src/lib/services.ts`: `subscribe` reports success without sending anything, and `createCheckout` returns `null`, so the cart says checkout is not open yet.
- The social links in `src/scenes/Finale.tsx` point at each network's home page.
- Brand, prices, story and altitudes are fictional.

## Images

Drinks, the cup, the bag and the beans are original 3D work, modelled and path-traced in Blender for this project.
Photographs are CC0 from StockSnap, rawpixel and the WordPress Photo Directory. The studio lighting environment is
`brown_photostudio_02` from Poly Haven (CC0). Typefaces are Gloock and Hanken Grotesk (SIL OFL).
