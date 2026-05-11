# Wind Poem

![Wind Poem preview](assets/wind-poem-preview.png)

Wind Poem is a small interactive artwork built with p5.js. A vertical poem rests like dark ink on a pale page, then breaks into dust-like particles when wind passes through it. The wind follows the direction of the mouse movement, and the particles slowly return to their original characters.

## Features

- Vertical poem rendered as an interactive particle field
- Mouse-driven wind that follows the cursor movement direction
- Stronger continuous gust with the spacebar
- Smooth text layer that fades while characters break apart
- Simple Web Audio wind noise with a speaker toggle

## Controls

- Move the mouse near the poem to create wind
- Hold `Space` to create a stronger gust
- Click the speaker icon in the upper-right corner to turn sound on or off

## Files

- `index.html`: page structure and p5.js loading
- `style.css`: layout and speaker button styling
- `sketch.js`: p5.js sketch, particles, wind motion, and audio

## Run Locally

Open `index.html` directly in a browser, or serve the folder locally:

```sh
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000/index.html
```

## Deploy To GitHub Pages

This is a static site, so it can be published directly with GitHub Pages.

1. Push this repository to GitHub.
2. Open the repository settings.
3. Go to `Pages`.
4. Select the `main` branch and `/ (root)` as the source.
5. Save the setting and wait for GitHub Pages to publish the site.

## Notes

Particle density is controlled by `sampleStep` in `sketch.js`. Lower values make the characters smoother, but they increase the number of particles and rendering cost.
