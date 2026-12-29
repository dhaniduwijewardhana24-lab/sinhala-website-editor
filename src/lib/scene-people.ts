import * as THREE from "three";

export type FigureLook = {
  height: number;
  skin: string;
  top: string;
  bottom: string;
  hair: string;
  /** A dress colour turns the figure into a girl in a dress. */
  dress?: string;
  ponytail?: boolean;
};

export type Figure = {
  group: THREE.Group;
  body: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  height: number;
  phase: number;
};

type Track = (d: { dispose: () => void }) => void;

export function createFigure(look: FigureLook, track: Track): Figure {
  const H = look.height;
  const mat = (color: string, roughness = 0.85) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness });
    track(m);
    return m;
  };
  const skin = mat(look.skin, 0.7);
  const top = mat(look.dress ?? look.top);
  const bottom = mat(look.dress ? look.skin : look.bottom);
  const hair = mat(look.hair, 0.6);

  const part = (geo: THREE.BufferGeometry, m: THREE.Material) => {
    track(geo);
    const mesh = new THREE.Mesh(geo, m);
    mesh.castShadow = true;
    return mesh;
  };

  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);

  const limb = (x: number, y: number, r: number, len: number, m: THREE.Material) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    const mesh = part(new THREE.CapsuleGeometry(r, len, 3, 8), m);
    mesh.position.y = -len / 2 - r * 0.5;
    pivot.add(mesh);
    body.add(pivot);
    return pivot;
  };

  const hip = 0.47 * H;
  const legL = limb(-0.065 * H, hip, 0.042 * H, 0.38 * H, bottom);
  const legR = limb(0.065 * H, hip, 0.042 * H, 0.38 * H, bottom);

  const torso = part(new THREE.CapsuleGeometry(0.1 * H, 0.2 * H, 4, 10), top);
  torso.position.y = hip + 0.17 * H;
  torso.scale.z = 0.7;
  body.add(torso);

  if (look.dress) {
    const skirt = part(new THREE.CylinderGeometry(0.1 * H, 0.21 * H, 0.26 * H, 12), top);
    skirt.position.y = hip - 0.04 * H;
    body.add(skirt);
  }

  const shoulder = hip + 0.3 * H;
  const armL = limb(-0.145 * H, shoulder, 0.032 * H, 0.27 * H, look.dress ? skin : top);
  const armR = limb(0.145 * H, shoulder, 0.032 * H, 0.27 * H, look.dress ? skin : top);

  const headR = (H < 1.4 ? 0.095 : 0.075) * H;
  const head = part(new THREE.SphereGeometry(headR, 16, 12), skin);
  head.position.y = shoulder + 0.06 * H + headR;
  body.add(head);

  const hairCap = part(
    new THREE.SphereGeometry(headR * 1.08, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hair,
  );
  hairCap.position.copy(head.position);
  hairCap.rotation.x = -0.35;
  body.add(hairCap);

  if (look.ponytail) {
    const tail = part(new THREE.CapsuleGeometry(headR * 0.3, headR * 1.3, 3, 8), hair);
    tail.position.set(0, head.position.y - headR * 0.3, -headR * 1.15);
    tail.rotation.x = 0.5;
    body.add(tail);
  }

  return { group, body, legL, legR, armL, armR, height: H, phase: Math.random() * 6 };
}

/** Swing the limbs for the given ground speed (m/s). */
export function poseFigure(f: Figure, speed: number, dt: number) {
  f.phase += dt * speed * (3.4 / Math.sqrt(f.height));
  const amp = Math.min(0.95, speed * 0.32);
  const s = Math.sin(f.phase) * amp;
  f.legL.rotation.x = s;
  f.legR.rotation.x = -s;
  f.armL.rotation.x = -s * 0.85;
  f.armR.rotation.x = s * 0.85;
  f.body.position.y = Math.abs(Math.cos(f.phase)) * amp * 0.035 * f.height;
  f.body.rotation.x = Math.min(0.22, speed * 0.05);
}
