# Cover image

`cover.png` (1600 x 900) and `cover.jpg` are the cover for the Builder Center project
page. All text in the image comes from the made-up UK sample letter and the real output
of the rules pass. Colours come from `app/globals.css`.

## Make it again

The page uses the Geist fonts. Copy them from a build, then render with Chrome:

```bash
npm run build
cp .next/static/media/*-s.p.*.woff2 /tmp/   # find Geist and Geist Mono, see below
# Name them Geist.woff2 and GeistMono.woff2 in this folder.
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new \
  --hide-scrollbars --force-device-scale-factor=1 --window-size=1600,900 \
  --virtual-time-budget=2000 --screenshot="$PWD/docs/cover/cover.png" \
  "file://$PWD/docs/cover/cover.html"
```

To find which file is which font, search the built CSS:
`grep -ho "font-family:[^;]*;[^}]*\.p\.[a-z0-9_.-]*woff2" .next/static/chunks/*.css`

The font files are not in the repo (see `.gitignore`).

If you change the cover text, run the same words through `translate()` first. The plain
card must show the real output.
