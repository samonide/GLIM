# GLIM Studio (V3 Plushie Edition)

Living plushie AI mascot studio built with pure SVG, Vite, React 19, and TypeScript. Zero glossy plastic 3D shine, zero WebGL, zero heavy UI libraries, zero external assets.

## Live

- **GitHub Pages:** https://samonide.github.io/GLIM/
- **Cloudflare Pages mirror:** https://glim-w4s.pages.dev/

## Features

- **Soft matte velvet plush shader:** Subtle vertical matte gradient, warm tinted `2.8px` rounded outlines, cream belly & inner-ear patches, dreamy radial blush, and cream Susuwatari eye halos on dark tones (`Sumi Ink`, `Espresso`).
- **8 huggable plushie silhouettes:** Soot Puff, Kitty, Ghostie, Pocket Bot, Cloudlet, Bunny (upright + floppy bent ear), Mochi, and Starlet.
- **16 plush fleece colors + custom hex picker** with automatic outline/eye/ink contrast.
- **16 expressive AI moods:** Brow-free innocent defaults, delicate brows only on `Curious`/`Thinking`/`Suspicious`/`Confused`/`Sad`/`Proud` (lifted clear of Glasses), plus `Error` click-to-comfort recovery to `Happy` + heart pop.
- **8 cozy felt charms & 4 kawaii eye styles:** Sprout, Headphones, Glasses, Halo, Antenna, Crown, Bow, None; Plush Bead, Starry Sparkle, Happy Arcs, Big Anime Gloss.
- **Tactile interactivity:** Cursor gaze tracking, natural double-blinking, elastic plush drag (`Math.tanh` squish) + spring return, click-to-boop squash-and-stretch, Randomize (`R`), Dark Studio (`D`), live `32px`/`20px` chat preview, optional Web Audio micro-sounds, optional live Mic (`AnalyserNode`) reactivity with graceful fallback, URL preset sync + Copy Share Link, and `prefers-reduced-motion` support.
- **Standalone exports:** Live vector SVG download, 2× `1024×1024` PNG download (Transparent or Studio Backdrop), and zero-dependency React (`Glim.tsx`) and Vanilla SVG snippets.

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

## Deploy (Cloudflare Pages / Vercel)

- **Build Command:** `npm run build`
- **Output Directory:** `dist`
