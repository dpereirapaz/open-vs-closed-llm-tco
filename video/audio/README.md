# Audio

The video renders **without an audio track by default** — LinkedIn (the primary target)
autoplays muted, and shipping no audio keeps the file small and avoids licensing issues.

## To add a licensed track

1. Drop a licensed audio file here, e.g. `audio/track.mp3`.
2. In `src/Tco.tsx`, add an `<Audio>` element inside the root `<AbsoluteFill>`:

   ```tsx
   import { Audio, staticFile } from "remotion";
   // ...inside <AbsoluteFill>:
   <Audio src={staticFile("audio/track.mp3")} />
   ```

   (Place the file under a `public/` folder, or use a relative import — see the Remotion
   `<Audio>` docs.)
3. Re-render. The MP4 will then include the track.

Only use audio you are licensed to distribute; the rest of this project is MIT / CC BY 4.0.
