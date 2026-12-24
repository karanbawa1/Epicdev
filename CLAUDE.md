# EPICDEV website

Marketing site for EPICDEV, an independent digital studio founded by Shobat. Next.js (App Router), plain JavaScript, plain CSS, Three.js. No Tailwind, no TypeScript, no UI library.

## Commands

- `npm install`
- `npm run dev` (http://localhost:3000)
- `npm run build` before every deploy

## Status

Built: homepage with every section, mobile layout, 3D dragon, enquiry form front end, SEO tags, schema, sitemap, robots.
The page was rendered and tested outside Next.js. `npm run build` has not been run yet, so do that first and fix anything it reports.

Next, in this order:
1. Install, build, and check the homepage on desktop and phone sizes.
2. Fill the blanks in `content/site.js` (ask the owner, see below).
3. Connect the form: it saves to a Google Sheet through `scripts/google-sheet.gs` (steps in README.md). The owner deploys it and gives the address for `formEndpoint`. There is no other backend.
4. JAVION case study page at `/work/javion`, linked from the Work section.
5. Deploy.

## Where things are

- `content/site.js`: all text, services, projects, contact details, and the `showPlaceholders` switch
- `app/globals.css`: all styles and design tokens
- `components/`: one file per section
- `components/avatarScene.js`: the 3D stage. `studio.js`: its lighting
- `public/models/dragon.glb`: the dragon, 5.1 MB, uses KHR_mesh_quantization

## 3D stage

One fixed canvas sits behind the page. The dragon moves between elements marked `data-avatar="<turn in degrees>"`, with optional `data-tilt` (degrees), `data-focus` (1 centres the head instead of the whole body) and `data-cut` (fades the coils below this height, 0 to 1). The element's height sets the model's height. Long gaps between two marked elements (over about 3 screens) make it stay with the nearest one instead of travelling. It stops rendering when out of view, and under `prefers-reduced-motion` it does not animate.

`components/dragonRig.js` bends the dragon along its spine: a flying wave from head to tail, the head follows the pointer, a tap sends a ripple, scrolling speeds it up. The spine data comes from `scripts/rig-dragon.mjs`, which must be run once on any new dragon model. A model without it shows unbent.

Fire: every few seconds the dragon breathes blue fire (`components/dragonFire.js`) at a nearby element marked `data-burn`, which turns blue for about 4 seconds (`data-lit`), then crumbles into ash (`data-ash`, `components/dragonAsh.js`) with the original colour underneath. It first turns its face to the target (`gaze`), holds it, and fires only while it is within a few degrees; it draws back before firing and the flames push it back (`brace`, both in `dragonRig.js`). A tap on empty space calls for fire sooner.

After an enquiry is sent, `components/Contact.js` sends `epicdev:sent` with the "Sent" word (`data-keep`), and the dragon fires at it once. A `data-keep` word stays blue and sheds sparks, and is never a normal target. Without the dragon the word turns blue by itself in CSS.

Coils: where no `data-avatar` element is in view, the dragon appears around a word or button marked `data-coil` and slides around it. The body behind the text is drawn on `.stage`, the part in front on `.stage-front`, which sits above the text. It dissolves when it changes place. The body crosses in front only in the spaces between letters (or near the ends of a button), so coil words are set in spaced Archivo capitals in place of Playfair. Use `data-coil` on single words or buttons only, one line each.

## Scroll and animation

- `components/Motion.js`: Lenis smooth scrolling (wheel and trackpad only, touch stays native) and the GSAP scroll reveals
- `components/Process.js`: the sideways section, a CSS sticky panel driven by ScrollTrigger
- The hero intro, hover effects and loops stay in CSS
- All GSAP work goes inside `gsap.matchMedia()` with `prefers-reduced-motion: no-preference`

## Design rules

- Near-black `#0A0A0B`, text `#F4F4F5`, silver `#C8CCD4`, body grey `#9A9AA3`, one accent `#4D7CFF`. The dragon uses the same colours: near-black scales, silver edges, blue gems (`TINT` in `components/avatarScene.js`).
- Archivo for headlines (condensed, weight 800), Playfair italic for one accent phrase per headline, Inter for body, JetBrains Mono for small labels. Fonts are self-hosted in `public/fonts`.
- Square corners on images, pill buttons, thin rules in place of cards. The enquiry form is the exception: one bordered sheet with a clear line around every box. No gradients, glass effects or glows.
- Touch targets at least 44px. Text contrast at least 4.5:1. Keep visible focus and reduced-motion support.

## Content rules

- Never invent clients, testimonials, statistics, awards or project results.
- Missing facts stay empty in `content/site.js`. They show as "To add" notes until `showPlaceholders` is `false`.
- Plain, short, direct copy. No em dashes.

## Still needed from the owner

- Email, phone or WhatsApp, social links, domain
- Founder portrait and one line of background
- JAVION: own brand or client, services, problem, solution, design approach, technologies, year, three screenshots
- Which tools in `expertise` are really used, then set `toolsConfirmed` to `true`
