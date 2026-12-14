# Rally

[Open Rally](https://orangebl00d.github.io/rally/)

Five 20-minute strength and mobility workouts with 29 interactive movement demonstrations. Choose a day to start a session or use **Movement library** to practice one exercise. Drag the model to rotate the view. Use the speed control or move the slider to study a rep.

Each session includes a five-minute warm-up, two six-minute rounds and a three-minute cool-down. The workout timer pauses when you hide the tab. Demo playback controls work independently of the timer.

## Run locally

Open [docs/index.html](docs/index.html) in a browser after downloading the repository. The app works offline. Optional exercise guides open external websites.

## Build and test

Use Node.js 20 or newer.

```sh
npm ci
npm test
npm run build
npm run dev
```

Open [the local preview](http://127.0.0.1:41785/). The build produces identical files at `dist/Rally.html` and `docs/index.html`. GitHub Pages serves the `docs` directory on `main`. Include the rebuilt page when merging changes.

The app uses Three.js, Manrope and DM Sans. The standalone HTML includes their licenses.
