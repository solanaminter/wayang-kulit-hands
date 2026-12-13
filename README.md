# Wayang Kulit · Tok Dalang

A full-screen Kelantanese shadow theatre built with Vite, TypeScript and Three.js. The puppets, scenery, lighting, instruments and score are generated in the browser.

## Run locally

Use a recent Node.js release and a browser with WebGL 2.

```sh
npm ci
npm run dev
```

Run `npm run build` to type-check and compile the app to `dist/`. Use `npm run preview` to serve that build locally.

## Perform

| Control | Action |
| --- | --- |
| Mouse or touch | Move the selected puppet. Hold to articulate an arm or jaw. A second touch controls its partner. |
| 1, 2, 3, 4 | Select Seri Rama, Hanuman Kera Putih, Wak Long or Sang Naga. |
| Space | Trigger lightning, thunder and the gong. |
| R | Return both puppets to their opening positions and turn the webcam off. |
| Audience / Backstage | Switch between the projection and painted leather. |
| Speaker | Start or mute the score. Performing also starts the sound unless you muted it. |

**Webcam Tok Dalang** requires a secure origin such as HTTPS or localhost. Enabling the webcam requests video only, then loads the MediaPipe runtime from jsDelivr and the hand landmark model from Google Cloud Storage. Video processing stays in the browser. Turn off the webcam or press the stage to return to manual control.

Show one palm to move the selected puppet or use both hands to play the pair. Tilt a wrist to lean, pinch thumb and index finger to articulate, and bring both palms together quickly to trigger thunder.

## How it works

- `src/puppets/` draws the pierced patterns on transparent sheets. Three.js joints rotate the limbs, props and jaws around their pins.
- `src/stage.ts` renders the assembled figures to a texture. `atmosphere.glsl` integrates shafts and smoke. `kelir.glsl` combines the pigments, soft shadow, weave and scenic layers.
- `src/backstage.ts` builds the hanging brass lamp and instruments from lit meshes.
- `src/tracking.ts` maps hand landmarks to the same targets as pointer input. `src/music.ts` synthesizes tuned percussion, reeds and thunder with Web Audio.
