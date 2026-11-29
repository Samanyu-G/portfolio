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
- `src/components/Covers.jsx` has the code-drawn project covers. To use a real screenshot instead, add `image: 'media/your-file.webp'`
  to that project in `data.js` (e.g. the Ciderlabs/Detective Bingo covers from itch.io).
- `src/components/OrbField.jsx` is the playable title screen (a web remake of the Unity orb prototype).
- `public/media/` contains the cleaned-up editor clips, their posters and the Blender render.
- `public/Samanyu_Gupta_Resume.pdf` is the file behind every resume button. Replace it to update the resume everywhere.

## Cleaning up a phone recording of the Unity editor
`tools/rectify.py` tracks the static editor UI around the Game view (ORB features + homography), smooths the motion,
and warps the Game view into a flat rectangle, then denoises and sharpens it with ffmpeg.
```bash
pip install opencv-python-headless scipy
# src  ref_time  start  end  game-view corners (TL,TR,BR,BL in the reference frame)  outW outH  out
python tools/rectify.py clip.mp4 12 4 36 104,6,532,4,534,262,106,266 960 576 out.mp4
```
Recording tips that help most: lock the phone on something steady, turn off the room lights behind you (reflections), and record the Game view maximised.
