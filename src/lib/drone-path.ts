// The cinematic drone shot: far away -> fly in -> once around the house -> rise above the roof.

export const DRONE_DURATIONS = [15, 20, 30] as const;
export type DroneDuration = (typeof DRONE_DURATIONS)[number];

export type DronePose = { x: number; y: number; z: number; tx: number; ty: number; tz: number };

const CENTER = { x: 3, z: 0 };
const APPROACH_END = 0.22;
const ORBIT_END = 0.74;
const START_ANGLE = 0.45;

const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Camera position and look-at point for progress u in 0..1. */
export function dronePose(u: number): DronePose {
  const p = Math.min(1, Math.max(0, u));
  const a = smooth(p / APPROACH_END);
  const b = smooth((p - APPROACH_END) / (ORBIT_END - APPROACH_END));
  const c = smooth((p - ORBIT_END) / (1 - ORBIT_END));
  const around = smooth((p - APPROACH_END * 0.7) / (1 - APPROACH_END * 0.7));

  const radius = lerp(lerp(lerp(165, 40, a), 31, b), 7, c);
  const height = lerp(lerp(lerp(36, 12, a), 16, b), 56, c);
  const angle = START_ANGLE - 0.5 * (1 - a) + (Math.PI * 2 + 1.1) * around;

  return {
    x: CENTER.x + Math.sin(angle) * radius,
    y: height,
    z: CENTER.z + Math.cos(angle) * radius,
    tx: CENTER.x,
    ty: lerp(lerp(7, 4.5, a), 6, c),
    tz: CENTER.z,
  };
}
