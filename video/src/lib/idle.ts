// Gentle motion after a component's last step, so holds never read as frozen frames.
export type IdleMode = "pulse" | "none";

/**
 * Default when a spec doesn't set `idle`. Kept at "none" so approved v1 specs render exactly as
 * before; v2 specs set `idle: "pulse"` (flip this one constant to make pulsing the default).
 */
export const IDLE_DEFAULT: IdleMode = "none";

/** 0..1 sine wave with the given period, starting at 0 when `frame === from`. 0 before `from`. */
export const idleWave = (frame: number, from: number, fps: number, periodSec = 0.8): number =>
  frame < from ? 0 : 0.5 - 0.5 * Math.cos(((frame - from) / (periodSec * fps)) * 2 * Math.PI);

/** Small deterministic hash -> 0..1 (no Math.random: renders must be reproducible). */
export const seeded = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
