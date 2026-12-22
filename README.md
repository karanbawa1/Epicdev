# EPICDEV website

Next.js site with a Three.js dragon.

## Run it

1. Install Node.js (LTS) from nodejs.org.
2. Open a terminal in this folder.
3. Run `npm install`, then `npm run dev`.
4. Open http://localhost:3000

## Edit it

Text, contact details, services and projects are all in `content/site.js`.

- Screenshots go in `public/work`, e.g. `public/work/javion-home.jpg`, then set `images.home` to `/work/javion-home.jpg`.
- The 3D dragon is `public/models/dragon.glb`. To replace it, add another model without Draco or Meshopt compression and update `avatarModel`. Then run `node scripts/rig-dragon.mjs public/models/<file>.glb` once so its body can bend. The script only fits models exported from the same dragon builder; any other model shows unbent.
- The contact form needs a form service address in `formEndpoint` (Formspree works). Until then it tells visitors nothing was sent.

## Before launch

1. Fill in the blanks in `content/site.js` and set `url` to your domain.
2. Check the tools list, then set `toolsConfirmed` to `true`.
3. Set `showPlaceholders` to `false`.
4. Run `npm run build` to check that it builds.
5. Deploy to a host that runs Next.js, such as Vercel.
