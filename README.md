# Wind Poem

Wind Poem is a small p5.js artwork. A vertical poem rests as dark ink on a pale page, then breaks into dust-like particles when the cursor moves across it. The particles drift with the direction of the mouse movement and slowly return to the original characters.

## Features

- Vertical Japanese poem rendered as an interactive particle field
- Mouse-driven wind that follows the direction of cursor movement
- Spacebar gust for a stronger continuous wind
- Smooth text layer that fades while the characters break apart
- Optional Web Audio wind noise with a speaker toggle

## Controls

- Move the mouse across the poem to create wind
- Hold `Space` for a stronger gust
- Click the speaker icon in the upper-right corner to turn sound on or off

## Files

- `index.html`: page structure and p5.js loading
- `style.css`: page layout and sound-toggle styling
- `sketch.js`: p5.js sketch, particles, wind motion, and audio

## Run Locally

Open `index.html` in a browser, or serve the folder locally:

```sh
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000/index.html
```

## Deploy To GitHub Pages

This is a static site, so it can be served directly from GitHub Pages.

1. Push this repository to GitHub.
2. Open the repository settings.
3. Go to Pages.
4. Choose the `main` branch and `/ (root)` as the source.
5. Save the setting and wait for GitHub Pages to publish the site.

## Notes

The particle density is controlled by `sampleStep` in `sketch.js`. Lower values make the characters smoother but increase the number of particles and rendering cost.
