# Glim

Make a small animated character for your AI: flat shapes, two expressive eyes and pink cheeks. Built with SVG, React 19 and TypeScript, with no WebGL and no UI library.

![Glim characters: Soot Puff, Bunny, Starlet, Ghostie, Kitty and Cloudlet](public/og-image.png)

## Live

- **GitHub Pages:** https://samonide.github.io/GLIM/
- **Cloudflare Pages mirror:** https://glim-w4s.pages.dev/

## Features

- **8 shapes** that morph into each other: Soot Puff, Kitty, Ghostie, Pocket Bot, Cloudlet, Bunny, Mochi and Starlet.
- **16 moods** made only from where the eyes sit, how they tilt and how big they are. The face slides around as if on a ball.
- **16 colors** plus your own. A color that would vanish into the page swaps to one you can see.
- **8 charms and 4 eye styles.**
- **It reacts:** eyes follow the cursor, it blinks, you can drag to squish or click to boop, and it moves to your voice with the mic on. Comfort it when it's in the Error mood.
- **Export** as a 1024px PNG (transparent or solid), SVG, or a React component that depends only on React.
- **Share** by link; every choice is in the URL.
- Shortcuts: `R` randomizes, `D` switches theme. Respects reduced motion.

## Development

```bash
npm install
npm run dev
```

## Checks & Production Build

```bash
npm run typecheck
npm test
npm run build
```

## How it works

| File | What it does |
| --- | --- |
| `src/engine/shapes.ts` | The 8 outlines, and where a face and charm sit on each |
| `src/engine/moods.ts` | The 16 moods, as numbers that can glide into each other |
| `src/engine/face.ts` | Places the eyes and cheeks on the ball |
| `src/engine/portrait.ts` | Draws a still glim, used by the previews and every export |
| `src/engine/stage.ts` | Draws the living one: morphing, blinking, following the cursor |
| `src/export/exporters.ts` | Share links, PNG, SVG and React output |

To add a shape, give it one closed path made of absolute `M`, `L`, `Q`, `C` and `Z` commands. Morphing, previews and exports then work without extra code.

## Deploy

Every push to `main` deploys to GitHub Pages through `.github/workflows/deploy-pages.yml`.

For another static host, such as Cloudflare Pages or Vercel, build with `npm run build` and serve `dist`.
