# Daisy’s Pop Therapy v2.0
Portrait-first Phaser 3/Matter arcade PWA. Original 3D art: eight toys, sunny backyard, and Daisy character poses/logo based on two owner-provided photos. Photos are not shipped.

## Play
- **Zen:** no timer, no loss. Tap or drag across toys.
- **Combo:** pop connected touching matching toys for extra points; single toys remain poppable.
- **Rush:** first pop starts a 60-second countdown. Play again from results.
- Rapid pops within 900ms raise the multiplier by 1 per five objects (max 5×). 100 points per manual pop × multiplier, plus 40 × group size × (group size−1) in Combo. Zoomies clears the yard at 50 manual pops and gives 50 points per swept toy.
- Sound toggle, lifetime pops and per-mode personal bests persist locally. Optional vibration only on compatible devices.

## Hosting
The existing Render Static Site extracts `pop-therapy-v1-built.zip` and publishes `site/`. The filename remains unchanged to avoid touching that working configuration; the content is v2. No runtime compute, server, database or paid API. The existing Daisy Chase repo is separate and unchanged.

## Maintenance
Node 20+ and Python 3 are sufficient; no npm install. The archive contains the locally vendored Phaser module from the v1 build (MIT notices in THIRD-PARTY-LICENSES), optimized WebP assets, and runnable native ES modules. Source code lives in `src/`; edit it, run `npm run build`, and publish `dist/` or package as `site/` in the existing ZIP. If rebuilding from the checked-in source, the current ZIP supplies asset and vendor dependencies; do not delete it before building. `npm run check` validates mechanics and required assets (run after build when public files are in dist).

On iPhone use Safari → Share → Add to Home Screen. Wait for offline-ready before going offline; storage may be evicted. On updated PWAs, close all open windows and reopen online (or use Update available). 
