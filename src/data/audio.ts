/**
 * Ambient background audio configuration for THE NEXT SIGNAL (TS//27).
 *
 * Place your original or properly licensed ambient electronic track at:
 *   public/audio/ts27-ambient.mp3
 *
 * No audio file is bundled in the repository. If the file is missing, the site
 * stays fully functional and the sound control displays a helpful notice when
 * a visitor attempts to turn sound on.
 */
export const AMBIENT_AUDIO_CONFIG = {
  src: "/audio/ts27-ambient.mp3",
  displayPath: "public/audio/ts27-ambient.mp3",
  title: "TS//27 Ambient Soundscape",
  defaultVolume: 0.42,
  fadeInMs: 650,
  fadeOutMs: 480,
  loop: true,
} as const;
