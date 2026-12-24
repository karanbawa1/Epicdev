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
- The contact form saves to a Google Sheet, see below. Until it is connected it tells visitors nothing was sent.
- Put your Instagram address in `socials.Instagram` to show the button in Contact and the footer link.

## Connect the form to Google Sheets

1. Make a new Google Sheet, e.g. "EPICDEV enquiries".
2. In the sheet, open Extensions > Apps Script. Delete what is there, paste all of `scripts/google-sheet.gs` and save.
3. Click Deploy > New deployment. Choose the type Web app. Set "Execute as" to Me and "Who has access" to Anyone, then Deploy.
4. Allow access when Google asks. It is your own script, so on the "not verified" page choose Advanced, then continue.
5. Copy the Web app address (it ends in `/exec`) into `formEndpoint` in `content/site.js`.

The sheet itself stays private: the address can only add rows, not read them. After changing the script, use Deploy > Manage deployments > Edit > New version, which keeps the same address.

## Before launch

1. Fill in the blanks in `content/site.js` and set `url` to your domain.
2. Check the tools list, then set `toolsConfirmed` to `true`.
3. Set `showPlaceholders` to `false`.
4. Run `npm run build` to check that it builds.
5. Deploy to a host that runs Next.js, such as Vercel.
