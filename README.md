# FB Image Lab

A one-page lab for the "scroll reveal" image trick: a word is hidden inside a photo so it
blends into the picture and is easier to read in the motion preview. Results in a real feed vary with the image, display and compression.

Everything runs in the browser. No upload, no backend, no analytics, no dependencies.

**Live:** https://goky40.github.io/fb-image-lab/

## What it does

- **Lab (tab 1)** — hides a word, Arabic or English, inside your photo. The word is drawn as
  an outline of vertical stripes over a background of horizontal stripes. Pick the trick type,
  the stripe density, the effect strength, an optional repeating mask and an optional tiled
  watermark. Everything renders live on three stages: the original PNG, a simulated Facebook
  first upload (Q80), and a simulated thief copy (0.73x + Q58).
- **Auto-Sweep** — runs the whole pipeline for stripe densities 1 to 6 on a 512px copy and
  picks the density with the largest SVS gap for your image.
- **Scroll simulator (tab 2)** — puts the original and the thief copy in a mock feed so you
  can scroll and see the effect the way a reader would.
- **Real forensic diff (tab 3)** — upload your original, the file you got back from Facebook,
  and a screenshot or re-upload. It measures PSNR, MAE and high-frequency retention, draws an
  amplified difference heatmap, and reports whether the hidden signature survived.
- **Report code** — a short pipe-delimited line (~45 tokens) that carries the whole experiment,
  for pasting into a chat instead of screenshots.
- **Hidden signature** — an optional ownership tag embedded in 16x16 block luminance
  differences, which may survive some JPEG compression. It is not cryptographic proof of ownership. Leave the field empty to skip it.

## How the trick works

Two stripe orientations sit on top of each other. The background carries horizontal stripes and
the letter strokes carry vertical stripes. Your eye reads the photo and the word stays buried.
When the image moves vertically past you, the horizontal stripes blur together and drop out while
the vertical ones stay sharp, so the word separates from the background in the motion simulation. Facebook's JPEG pass and a thief's rescale both eat the fine detail, which is what the
three-stage simulation and the SVS metric measure.

The stripe density is a factor, not a pixel count: the actual period scales with the image width,
so the same setting reads the same on a small image and a large one.

## Run it locally

No build step. Any static server works:

```bash
git clone https://github.com/goky40/fb-image-lab.git
cd fb-image-lab
python3 -m http.server 8080
# open http://localhost:8080/
```

Opening `index.html` straight from disk works too, except the service worker (which needs
`http://localhost` or HTTPS).

## Deploy

GitHub Pages serves the repository root of `main`. Push to `main` and the site is rebuilt at
https://goky40.github.io/fb-image-lab/ after the Pages build finishes.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The whole app: UI, pixel engine, analyzer, report generator |
| `manifest.json` | PWA manifest (installable, standalone) |
| `sw.js` | Service worker, offline cache for the app shell |
| `icon-192.png`, `icon-512.png`, `icon-512-maskable.png`, `apple-touch-icon.png`, `favicon-32.png` | Icons |
| `og-image.png` | Social preview, a real output of the hidden-word trick |

## Browser support

Tested in Chrome at a mobile viewport. The save button uses the Web Share API where it
exists (mobile) and falls back to a normal download. Clipboard copy needs a secure context.

## Privacy

Every pixel operation happens in the page. Nothing is uploaded, and the app does not send photo data over the network. The report code is generated locally and only leaves the device
if you copy it somewhere yourself.
