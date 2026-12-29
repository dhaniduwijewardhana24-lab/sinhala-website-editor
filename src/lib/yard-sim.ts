// Plain rules for the people in the 3D scene. No rendering code in here.

export type Bounds = { minX: number; maxX: number; minZ: number; maxZ: number };

export type Runner = { x: number; z: number; vx: number; vz: number; wander: number };

export type TagGame = {
  runners: Runner[];
  /** Index of the child who is "it" (the chaser). */
  it: number;
  /** Seconds the new chaser stands still after being tagged. */
  freeze: number;
  /** The previous chaser cannot be tagged straight back. */
  immune: number;
  immuneTime: number;
  bounds: Bounds;
  time: number;
};

export const TAG_DISTANCE = 0.75;
const CHASE_SPEED = 3.5;
const FLEE_SPEED = 3.1;
const JOG_SPEED = 1.3;
const FREEZE_TIME = 1.1;
const IMMUNE_TIME = 2.5;
const WALL_MARGIN = 2.2;

export function createTagGame(count: number, bounds: Bounds, rand: () => number): TagGame {
  const runners: Runner[] = [];
  for (let i = 0; i < count; i++) {
    runners.push({
      x: bounds.minX + (0.15 + 0.7 * rand()) * (bounds.maxX - bounds.minX),
      z: bounds.minZ + (0.15 + 0.7 * rand()) * (bounds.maxZ - bounds.minZ),
      vx: 0,
      vz: 0,
      wander: rand() * 10,
    });
  }
  return { runners, it: 0, freeze: 0, immune: -1, immuneTime: 0, bounds, time: 0 };
}

function wallPush(r: Runner, b: Bounds) {
  let px = 0;
  let pz = 0;
  if (r.x - b.minX < WALL_MARGIN) px += 1 - (r.x - b.minX) / WALL_MARGIN;
  if (b.maxX - r.x < WALL_MARGIN) px -= 1 - (b.maxX - r.x) / WALL_MARGIN;
  if (r.z - b.minZ < WALL_MARGIN) pz += 1 - (r.z - b.minZ) / WALL_MARGIN;
  if (b.maxZ - r.z < WALL_MARGIN) pz -= 1 - (b.maxZ - r.z) / WALL_MARGIN;
  return { px, pz };
}

export function stepTagGame(g: TagGame, dt: number) {
  g.time += dt;
  if (g.freeze > 0) g.freeze -= dt;
  if (g.immuneTime > 0) {
    g.immuneTime -= dt;
    if (g.immuneTime <= 0) g.immune = -1;
  }
  const chaser = g.runners[g.it];
  if (!chaser) return;

  // who the chaser goes after: the nearest child who may be tagged
  let target = -1;
  let best = Infinity;
  g.runners.forEach((r, i) => {
    if (i === g.it || i === g.immune) return;
    const d = Math.hypot(r.x - chaser.x, r.z - chaser.z);
    if (d < best) {
      best = d;
      target = i;
    }
  });

  g.runners.forEach((r, i) => {
    let dx = 0;
    let dz = 0;
    let speed = 0;
    if (i === g.it) {
      const t = g.runners[target];
      if (t && g.freeze <= 0) {
        dx = t.x - r.x;
        dz = t.z - r.z;
        speed = CHASE_SPEED;
      }
    } else {
      const ax = r.x - chaser.x;
      const az = r.z - chaser.z;
      const d = Math.hypot(ax, az) || 0.001;
      const near = d < 7;
      const w = g.time * 0.7 + r.wander;
      const wx = Math.cos(w);
      const wz = Math.sin(w * 1.3);
      if (near) {
        dx = ax / d + wx * 0.35;
        dz = az / d + wz * 0.35;
        speed = FLEE_SPEED;
      } else {
        dx = wx;
        dz = wz;
        speed = JOG_SPEED;
      }
      // keep some room between the children
      g.runners.forEach((o, j) => {
        if (j === i || j === g.it) return;
        const sx = r.x - o.x;
        const sz = r.z - o.z;
        const sd = Math.hypot(sx, sz);
        if (sd > 0 && sd < 1.4) {
          dx += (sx / sd) * (1.4 - sd);
          dz += (sz / sd) * (1.4 - sd);
        }
      });
    }
    const { px, pz } = wallPush(r, g.bounds);
    dx += px * 2.2;
    dz += pz * 2.2;
    const len = Math.hypot(dx, dz);
    const tx = len > 0.001 ? (dx / len) * speed : 0;
    const tz = len > 0.001 ? (dz / len) * speed : 0;
    const k = Math.min(1, dt * 4);
    r.vx += (tx - r.vx) * k;
    r.vz += (tz - r.vz) * k;
    r.x = Math.min(g.bounds.maxX, Math.max(g.bounds.minX, r.x + r.vx * dt));
    r.z = Math.min(g.bounds.maxZ, Math.max(g.bounds.minZ, r.z + r.vz * dt));
  });

  // tag: the caught child becomes the chaser
  const t = g.runners[target];
  if (t && g.freeze <= 0 && Math.hypot(t.x - chaser.x, t.z - chaser.z) < TAG_DISTANCE) {
    g.immune = g.it;
    g.immuneTime = IMMUNE_TIME;
    g.it = target;
    g.freeze = FREEZE_TIME;
  }
}

export type Walker = {
  x: number;
  z: number;
  vx: number;
  vz: number;
  points: readonly (readonly [number, number])[];
  next: number;
  pause: number;
  speed: number;
};

export function createWalker(
  points: readonly (readonly [number, number])[],
  speed: number,
): Walker {
  const first = points[0] ?? [0, 0];
  return {
    x: first[0],
    z: first[1],
    vx: 0,
    vz: 0,
    points,
    next: 1 % Math.max(points.length, 1),
    pause: 0,
    speed,
  };
}

export function stepWalker(w: Walker, dt: number, rand: () => number) {
  if (w.pause > 0) {
    w.pause -= dt;
    w.vx *= 0.8;
    w.vz *= 0.8;
    return;
  }
  const p = w.points[w.next];
  if (!p) return;
  const dx = p[0] - w.x;
  const dz = p[1] - w.z;
  const d = Math.hypot(dx, dz);
  if (d < 0.15) {
    w.next = (w.next + 1) % w.points.length;
    if (rand() < 0.45) w.pause = 0.8 + rand() * 2.2;
    return;
  }
  const k = Math.min(1, dt * 5);
  w.vx += ((dx / d) * w.speed - w.vx) * k;
  w.vz += ((dz / d) * w.speed - w.vz) * k;
  w.x += w.vx * dt;
  w.z += w.vz * dt;
}
