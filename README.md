# Samanyu Gupta — portfolio

React + Vite, no UI libraries. Fonts are self-hosted through @fontsource, and every asset lives in `public/`.

## Run and deploy
```bash
npm install
npm run dev        # local dev server
npm run build      # production build in dist/
```
To deploy on **Vercel**, import the repo. It detects Vite, so the build command is `npm run build` and the output directory is `dist`.
Netlify and GitHub Pages also work, because `base: './'` keeps every path relative.

## Where things live
- `src/data.js` holds **all the copy**: projects, reel captions, skills, side quests and links. Edit text here, not in the components.
- `src/lib/diorama.js` renders the mountain world (dusk in the hero, night in the contact section): layered terrain baked once
  per size into depth planes, then composited each frame with parallax, fog, light shafts, wisps and the pixel wanderer.
  Canvas 2D only; it pauses whenever it's off screen.
- `src/lib/sprite.js` holds the wanderer's pixel frames (12×16) and the campfire.
- `src/components/Hero.jsx` is the pinned title sequence (the scroll drives the camera push-in and letterbox).
- `src/components/Stages.jsx` holds each project's visual (phones, the pixel brewery diorama, the noir desk, the DryRunAI UI…).
  To use a real screenshot instead, add `image: 'media/your-file.webp'` to that project in `data.js`.
- `public/media/` contains the cleaned-up editor clips, their posters and the Blender render.
- `public/Samanyu_Gupta_Resume.pdf` is the file behind every resume button. Replace it to update the resume everywhere.

## Analytics
Vercel Web Analytics (`<Analytics />` in `App.jsx`). Send companies a personal link, e.g.
`samanyu-gupta.vercel.app/for/lightfury`: it opens the normal site (see `vercel.json`) and shows up as its own
page in Vercel → Analytics → Pages, so you can tell when someone there opened it.

## Motion
- `src/lib/motion.js`: Lenis smooth scroll + GSAP ScrollTrigger, set up inside `gsap.matchMedia()` (desktop / mobile /
  reduced motion) and fully reverted on unmount. Scroll-scrubbed reveals, word-by-word statements (`data-words`), depth
  parallax (`data-speed`), masked image reveals, section "sheets", the horizontal "Beyond the code" track, stage tilt on hover
  and the SVG liquid hover (`data-liquid`).
- `src/components/Wanderer.jsx`: the pixel character who travels down the page. Add `data-perch="stand|sit|watch|lantern"`
  (plus `data-px`/`data-px2` for where he stands/walks along the element's top edge) to give him somewhere new to go.
  `data-env="light|dark"` on a section decides whether his lantern is lit.
- `src/components/ReelGL.jsx`: React Three Fiber shader screen for the editor reel (liquid transitions, cursor ripple).
  Lazy-loaded, desktop only, renders only while visible; phones get the plain video.

## Cleaning up a phone recording of the Unity editor
`tools/rectify.py` tracks the static editor UI around the Game view (ORB features + homography), smooths the motion,
and warps the Game view into a flat rectangle, then denoises and sharpens it with ffmpeg.
```bash
pip install opencv-python-headless scipy
# src  ref_time  start  end  game-view corners (TL,TR,BR,BL in the reference frame)  outW outH  out
python tools/rectify.py clip.mp4 12 4 36 104,6,532,4,534,262,106,266 960 576 out.mp4
```
Recording tips that help most: lock the phone on something steady, turn off the room lights behind you (reflections), and record the Game view maximised.
