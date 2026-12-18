# TS//27 Ambient Audio Asset

No audio track is bundled in this repository.

To enable ambient background playback across **THE NEXT SIGNAL**, place an original or properly licensed instrumental ambient electronic track at:

```text
public/audio/ts27-ambient.mp3
```

### Recommended audio characteristics
- **Format**: MP3 (`44.1 kHz`, stereo, `128–192 kbps`, seamlessly loopable) — or update `src` in `src/data/audio.ts` if using `.ogg` or `.wav`.
- **Mood**: Deep atmospheric synth pads, restrained electronic pulse, gentle evolving harmonic textures, subtle futuristic warmth.
- **Avoid**: Vocals, aggressive bass, heavy EDM drops, or loud repetitive loops.

### Playback behaviour
- Music is **OFF by default** and never autoplays.
- The single persistent `<audio>` instance is mounted inside `AmbientAudioProvider` (`src/components/AmbientAudioContext.tsx`) with `preload="none"`, so missing audio files never trigger console 404 noise on initial page load.
- If a visitor toggles **SOUND ON** before a file is supplied, the control cleanly stays muted and displays a setup message pointing to `public/audio/ts27-ambient.mp3`.
