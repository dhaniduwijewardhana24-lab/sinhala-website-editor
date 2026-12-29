import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { dronePose } from "./drone-path";
import { createFigure, poseFigure, type Figure, type FigureLook } from "./scene-people";
import {
  createTagGame,
  createWalker,
  stepTagGame,
  stepWalker,
  type TagGame,
  type Walker,
} from "./yard-sim";

export type CameraView = "front" | "top" | "tour" | "inside";

export type SceneAssets = { sky: string; grass: string; grassNormal: string };

type Flight = {
  fromPos: THREE.Vector3;
  toPos: THREE.Vector3;
  fromTarget: THREE.Vector3;
  toTarget: THREE.Vector3;
  start: number;
  duration: number;
  onDone?: () => void;
};

const VIEWS: Record<CameraView, { pos: THREE.Vector3; target: THREE.Vector3 }> = {
  front: { pos: new THREE.Vector3(3, 6.5, 36), target: new THREE.Vector3(3, 4.5, 0) },
  top: { pos: new THREE.Vector3(3, 50, 0.02), target: new THREE.Vector3(3, 0, 0) },
  tour: { pos: new THREE.Vector3(30, 20, 26), target: new THREE.Vector3(3, 4, 0) },
  inside: { pos: new THREE.Vector3(9, 27, 24), target: new THREE.Vector3(0, 2, 0) },
};

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function createShingleTexture() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#e9e9e9";
  ctx.fillRect(0, 0, size, size);
  const rows = 16;
  const rowH = size / rows;
  const tabW = size / 8;
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : tabW / 2;
    for (let c = -1; c < 9; c++) {
      const g = 212 + Math.floor(Math.random() * 40);
      ctx.fillStyle = `rgb(${g},${g},${g})`;
      ctx.fillRect(c * tabW + offset + 1, r * rowH, tabW - 2, rowH - 4);
    }
    ctx.fillStyle = "rgb(120,120,120)";
    ctx.fillRect(0, r * rowH + rowH - 4, size, 4);
  }
  // granule speckle
  for (let i = 0; i < 9000; i++) {
    const v = 180 + Math.floor(Math.random() * 75);
    ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    ctx.fillRect(Math.random() * size, Math.random() * size, 1.5, 1.5);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createNoiseTexture(base: string, speck: string, density = 6000, blockSize = 0) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  if (blockSize > 0) {
    for (let y = 0; y < size; y += blockSize) {
      const off = (y / blockSize) % 2 === 0 ? 0 : blockSize;
      for (let x = -blockSize; x < size; x += blockSize * 2) {
        const v = Math.floor(Math.random() * 30) - 15;
        ctx.fillStyle = `rgba(${128 + v},${120 + v},${108 + v},0.35)`;
        ctx.fillRect(x + off + 1, y + 1, blockSize * 2 - 2, blockSize - 2);
      }
    }
  }
  ctx.fillStyle = speck;
  for (let i = 0; i < density; i++) {
    ctx.globalAlpha = Math.random() * 0.25;
    ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function scaleBoxTopUV(geo: THREE.BufferGeometry, su: number, sv: number) {
  const uv = geo.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i);
    const v = uv.getY(i);
    // rotate so shingle rows run parallel to the ridge
    uv.setXY(i, v * sv, u * su);
  }
  uv.needsUpdate = true;
}

function hipRoofGeometry(w: number, d: number, h: number) {
  const a = w / 2;
  const b = d / 2;
  const r = Math.max(a - b, 0);
  type P = [number, number, number];
  const FL: P = [-a, 0, b];
  const FR: P = [a, 0, b];
  const BL: P = [-a, 0, -b];
  const BR: P = [a, 0, -b];
  const RL: P = [-r, h, 0];
  const RR: P = [r, h, 0];
  const tris: [P, P, P][] = [
    [FL, FR, RR],
    [FL, RR, RL],
    [BR, BL, RL],
    [BR, RL, RR],
    [FR, BR, RR],
    [BL, FL, RL],
  ];
  const positions: number[] = [];
  const uvs: number[] = [];
  const k = 1 / 3.2;
  tris.forEach((tri, idx) => {
    const side = idx >= 4;
    tri.forEach(([x, y, z]) => {
      positions.push(x, y, z);
      if (side) uvs.push(z * k, (Math.abs(x) + y * 0.75) * k);
      else uvs.push(x * k, (Math.abs(z) + y * 0.75) * k);
    });
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return { geo, ridgeHalf: r, a, b };
}

function createPlankTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const rows = 8;
  const rowH = size / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * 70 + r * 23;
    for (let x = -160; x < size; x += 160) {
      const v = Math.floor(Math.random() * 26);
      ctx.fillStyle = `rgb(${150 + v},${108 + v},${70 + v})`;
      ctx.fillRect(x + (off % 160), r * rowH, 158, rowH - 1);
    }
    ctx.fillStyle = "rgba(60,40,24,0.55)";
    ctx.fillRect(0, r * rowH + rowH - 1, size, 1);
  }
  for (let i = 0; i < 500; i++) {
    ctx.fillStyle = `rgba(70,45,25,${Math.random() * 0.12})`;
    ctx.fillRect(Math.random() * size, Math.random() * size, 20 + Math.random() * 50, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Hole = readonly [cx: number, cy: number, w: number, h: number];

/** A wall slab (x centred, y from 0) with window openings cut out. */
function wallGeometry(width: number, height: number, holes: readonly Hole[], thickness = 0.3) {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(width / 2, height);
  shape.lineTo(-width / 2, height);
  shape.closePath();
  for (const [cx, cy, w, h] of holes) {
    const p = new THREE.Path();
    p.moveTo(cx - w / 2, cy - h / 2);
    p.lineTo(cx - w / 2, cy + h / 2);
    p.lineTo(cx + w / 2, cy + h / 2);
    p.lineTo(cx + w / 2, cy - h / 2);
    p.closePath();
    shape.holes.push(p);
  }
  return new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
}

type Person = { figure: Figure; baseY: number; walker?: Walker };

const KID_LOOKS: FigureLook[] = [
  {
    height: 1.22,
    skin: "#e8b995",
    top: "#fff",
    bottom: "#fff",
    hair: "#3a2416",
    dress: "#e2506a",
    ponytail: true,
  },
  {
    height: 1.12,
    skin: "#c98d62",
    top: "#fff",
    bottom: "#fff",
    hair: "#141110",
    dress: "#f2c230",
    ponytail: true,
  },
  {
    height: 1.3,
    skin: "#f0c7a6",
    top: "#fff",
    bottom: "#fff",
    hair: "#b07a3a",
    dress: "#3f8fd6",
    ponytail: true,
  },
  {
    height: 1.05,
    skin: "#a8714a",
    top: "#fff",
    bottom: "#fff",
    hair: "#1c1512",
    dress: "#8e5fd0",
    ponytail: true,
  },
];

export class EstateScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private roofMat: THREE.MeshStandardMaterial;
  private ridgeMat: THREE.MeshStandardMaterial;
  private colorFrom = new THREE.Color();
  private colorTo = new THREE.Color();
  private colorStart = -1;
  private flight: Flight | null = null;
  private drone: { start: number; duration: number; onDone: () => void } | null = null;
  private resizeObserver: ResizeObserver;
  private intersectionObserver: IntersectionObserver;
  private visible = true;
  private disposed = false;
  private disposables: { dispose: () => void }[] = [];
  private onInteract: (() => void) | undefined;
  /** Where box() and window() add their meshes. */
  private parent: THREE.Object3D = this.scene;
  /** Roofs, dormers and chimney: hidden for the look-inside view. */
  private upper = new THREE.Group();
  private hemi!: THREE.HemisphereLight;
  private people: Person[] = [];
  private kids: Figure[] = [];
  private tag: TagGame;
  private rand = mulberry32(20261229);
  private lastTick = 0;
  private track = (d: { dispose: () => void }) => {
    this.disposables.push(d);
  };

  constructor(
    container: HTMLElement,
    initialColor: string,
    assets: SceneAssets,
    onInteract?: () => void,
  ) {
    this.container = container;
    this.onInteract = onInteract;
    const { clientWidth: w, clientHeight: h } = container;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.95;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.touchAction = "none";
    container.appendChild(this.renderer.domElement);

    this.scene.background = new THREE.Color("#9fbbe0");
    this.scene.fog = new THREE.Fog("#c3d2e4", 90, 420);

    this.camera = new THREE.PerspectiveCamera(38, w / h, 0.5, 600);
    this.camera.position.copy(VIEWS.front.pos);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(VIEWS.front.target);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 10;
    this.controls.maxDistance = 80;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.06;
    this.controls.autoRotateSpeed = 1.1;
    this.controls.enablePan = false;
    this.controls.addEventListener("start", () => {
      if (this.flight) this.flight = null;
      this.onInteract?.();
    });
    this.controls.update();

    const shingles = createShingleTexture();
    this.track(shingles);
    this.roofMat = new THREE.MeshStandardMaterial({
      color: initialColor,
      map: shingles,
      bumpMap: shingles,
      bumpScale: 2.5,
      roughness: 0.82,
      metalness: 0.05,
      side: THREE.DoubleSide,
    });
    this.ridgeMat = new THREE.MeshStandardMaterial({
      color: initialColor,
      roughness: 0.7,
      metalness: 0.1,
    });
    this.ridgeMat.color.multiplyScalar(0.7);

    this.tag = createTagGame(
      KID_LOOKS.length,
      { minX: -16, maxX: -3.5, minZ: 11.5, maxZ: 22.5 },
      this.rand,
    );

    this.buildLights();
    this.scene.add(this.upper);
    this.buildEstate(assets);
    this.buildInterior();
    this.buildPeople();
    this.buildSurroundings();
    this.loadSky(assets.sky);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);

    this.intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        this.visible = entry?.isIntersecting ?? true;
        this.renderer.setAnimationLoop(this.visible || this.drone ? this.tick : null);
      },
      { threshold: 0.01 },
    );
    this.intersectionObserver.observe(container);

    this.renderer.setAnimationLoop(this.tick);
  }

  private loadSky(url: string) {
    new HDRLoader().load(
      url,
      (tex) => {
        if (this.disposed) {
          tex.dispose();
          return;
        }
        tex.mapping = THREE.EquirectangularReflectionMapping;
        this.track(tex);
        this.scene.background = tex;
        this.scene.environment = tex;
        this.scene.environmentIntensity = 0.5;
        // the sky now fills the shadows, so the stand-in fill light goes
        this.hemi.intensity = 0;
        this.container.dataset["sceneReady"] = "true";
      },
      undefined,
      () => {
        // the painted sky colour and the fill light stay
        this.container.dataset["sceneReady"] = "true";
      },
    );
  }

  private buildLights() {
    this.hemi = new THREE.HemisphereLight("#cfe0ff", "#4a5a38", 1.1);
    this.scene.add(this.hemi);

    // placed where the sun sits in the sky image
    const sun = new THREE.DirectionalLight("#fff3df", 3.1);
    sun.position.set(34, 43, 23);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -42;
    sun.shadow.camera.right = 42;
    sun.shadow.camera.top = 42;
    sun.shadow.camera.bottom = -42;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 130;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.04;
    this.scene.add(sun);

    for (const [x, y, z] of [
      [4.5, 4.6, 0],
      [-4, 2.9, 0],
      [-4, 5.5, 0],
    ] as const) {
      const lamp = new THREE.PointLight("#ffd9a8", 14, 13, 2);
      lamp.position.set(x, y, z);
      this.scene.add(lamp);
    }
  }

  private mesh(geo: THREE.BufferGeometry, mat: THREE.Material, cast = true, receive = true) {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast;
    m.receiveShadow = receive;
    this.disposables.push(geo);
    return m;
  }

  private box(
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const m = this.mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    this.parent.add(m);
    return m;
  }

  private beam(
    p1: THREE.Vector3,
    p2: THREE.Vector3,
    w: number,
    h: number,
    mat: THREE.Material,
    parent: THREE.Object3D,
  ) {
    const len = p1.distanceTo(p2);
    const m = this.mesh(new THREE.BoxGeometry(w, h, len + 0.2), mat);
    m.position.copy(p1).add(p2).multiplyScalar(0.5);
    m.lookAt(p2);
    parent.add(m);
    return m;
  }

  private gableRoof(
    span: number,
    length: number,
    rise: number,
    wallMat: THREE.Material,
    trimMat: THREE.Material,
    opts: { overhang?: number; frontEnd?: boolean; backEnd?: boolean } = {},
  ) {
    const { overhang = 0.6, frontEnd = true, backEnd = true } = opts;
    const group = new THREE.Group();
    const half = span / 2;
    const angle = Math.atan2(rise, half);
    const slopeLen = half / Math.cos(angle) + overhang;
    const thickness = 0.2;
    const boardLen = length + overhang * 2;
    for (const dir of [1, -1]) {
      const geo = new THREE.BoxGeometry(slopeLen, thickness, boardLen);
      scaleBoxTopUV(geo, slopeLen / 3.2, boardLen / 3.2);
      const board = this.mesh(geo, this.roofMat);
      const dx = Math.cos(angle) * dir;
      const dy = -Math.sin(angle);
      board.position.set((dx * slopeLen) / 2, rise + (dy * slopeLen) / 2 + thickness / 2, 0);
      board.rotation.z = -angle * dir;
      group.add(board);

      const fascia = this.mesh(new THREE.BoxGeometry(0.12, 0.35, boardLen), trimMat);
      fascia.position.set(dx * slopeLen, rise + dy * slopeLen, 0);
      group.add(fascia);
    }
    const ridge = this.mesh(new THREE.BoxGeometry(0.34, 0.22, boardLen + 0.05), this.ridgeMat);
    ridge.position.set(0, rise + 0.2, 0);
    group.add(ridge);

    const shape = new THREE.Shape();
    shape.moveTo(-half, 0);
    shape.lineTo(half, 0);
    shape.lineTo(0, rise);
    shape.closePath();
    const endGeo = new THREE.ShapeGeometry(shape);
    this.disposables.push(endGeo);
    if (frontEnd) {
      const end = new THREE.Mesh(endGeo, wallMat);
      end.position.z = length / 2;
      end.receiveShadow = true;
      group.add(end);
    }
    if (backEnd) {
      const end = new THREE.Mesh(endGeo, wallMat);
      end.position.z = -length / 2;
      end.rotation.y = Math.PI;
      end.receiveShadow = true;
      group.add(end);
    }
    return group;
  }

  private window(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    facing: "z" | "-z" | "x" | "-x",
    frameMat: THREE.Material,
    glassMat: THREE.Material,
    mullions = true,
  ) {
    const g = new THREE.Group();
    const bar = (bw: number, bh: number, bx: number, by: number) => {
      const b = this.mesh(new THREE.BoxGeometry(bw, bh, 0.16), frameMat, false);
      b.position.set(bx, by, 0);
      g.add(b);
    };
    bar(w + 0.3, 0.15, 0, h / 2 + 0.075);
    bar(w + 0.3, 0.15, 0, -h / 2 - 0.075);
    bar(0.15, h, -w / 2 - 0.075, 0);
    bar(0.15, h, w / 2 + 0.075, 0);
    const glass = this.mesh(new THREE.PlaneGeometry(w, h), glassMat, false, false);
    glass.position.z = 0.03;
    g.add(glass);
    if (mullions) {
      const v = this.mesh(new THREE.BoxGeometry(0.08, h, 0.06), frameMat, false);
      v.position.z = 0.05;
      g.add(v);
      const hz = this.mesh(new THREE.BoxGeometry(w, 0.08, 0.06), frameMat, false);
      hz.position.z = 0.05;
      g.add(hz);
    }
    const sill = this.mesh(new THREE.BoxGeometry(w + 0.5, 0.12, 0.34), frameMat);
    sill.position.set(0, -h / 2 - 0.2, 0.12);
    g.add(sill);
    g.position.set(x, y, z);
    g.rotation.y = { z: 0, "-z": Math.PI, x: Math.PI / 2, "-x": -Math.PI / 2 }[facing];
    this.parent.add(g);
  }

  private tree(x: number, z: number, scale = 1, evergreen = false) {
    const trunkMat = new THREE.MeshStandardMaterial({ color: "#4a3526", roughness: 1 });
    const leafMat = new THREE.MeshStandardMaterial({
      color: evergreen ? "#2c5233" : "#4b7a3a",
      roughness: 0.95,
      flatShading: true,
    });
    this.disposables.push(trunkMat, leafMat);
    const trunk = this.mesh(
      new THREE.CylinderGeometry(0.22 * scale, 0.32 * scale, 3 * scale, 8),
      trunkMat,
    );
    trunk.position.set(x, 1.5 * scale, z);
    this.scene.add(trunk);
    if (evergreen) {
      for (let i = 0; i < 3; i++) {
        const cone = this.mesh(
          new THREE.ConeGeometry((2.4 - i * 0.6) * scale, 3 * scale, 9),
          leafMat,
        );
        cone.position.set(x, (3 + i * 1.6) * scale, z);
        this.scene.add(cone);
      }
    } else {
      const blobs: [number, number, number, number][] = [
        [0, 4.4, 0, 2.2],
        [1.1, 3.8, 0.5, 1.6],
        [-1, 3.9, -0.4, 1.7],
        [0.2, 5.4, -0.3, 1.5],
      ];
      for (const [bx, by, bz, r] of blobs) {
        const crown = this.mesh(new THREE.IcosahedronGeometry(r * scale, 2), leafMat);
        crown.position.set(x + bx * scale, by * scale, z + bz * scale);
        this.scene.add(crown);
      }
    }
  }

  private buildEstate(assets: SceneAssets) {
    const stuccoTex = createNoiseTexture("#e8e1d4", "#8a7f6e", 7000);
    const stucco = new THREE.MeshStandardMaterial({ map: stuccoTex, roughness: 0.92 });
    // walls with window openings carry their size in the UVs, so this copy repeats per metre
    const wallTex = createNoiseTexture("#e8e1d4", "#8a7f6e", 7000);
    wallTex.repeat.set(0.22, 0.22);
    const wall = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.92 });
    const stoneTex = createNoiseTexture("#9a8f7f", "#4d4539", 5000, 16);
    stoneTex.repeat.set(4, 1);
    const stone = new THREE.MeshStandardMaterial({
      map: stoneTex,
      bumpMap: stoneTex,
      bumpScale: 1.5,
      roughness: 0.95,
    });
    const trim = new THREE.MeshStandardMaterial({ color: "#f4f1ea", roughness: 0.6 });
    const frame = new THREE.MeshStandardMaterial({
      color: "#2a2118",
      roughness: 0.5,
      metalness: 0.3,
    });
    // see-through panes on the hollow main house
    const glass = new THREE.MeshStandardMaterial({
      color: "#bcd9e6",
      roughness: 0.04,
      metalness: 0.9,
      transparent: true,
      opacity: 0.26,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    // mirror-like panes on the closed wings
    const darkGlass = new THREE.MeshStandardMaterial({
      color: "#27384a",
      roughness: 0.06,
      metalness: 0.95,
    });
    const wood = new THREE.MeshStandardMaterial({ color: "#4a2f1d", roughness: 0.55 });
    const garageMat = new THREE.MeshStandardMaterial({
      color: "#2e2a26",
      roughness: 0.6,
      metalness: 0.2,
    });
    const loader = new THREE.TextureLoader();
    const grassMap = loader.load(assets.grass);
    grassMap.colorSpace = THREE.SRGBColorSpace;
    const grassNormal = loader.load(assets.grassNormal);
    for (const t of [grassMap, grassNormal]) {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(90, 90);
      t.anisotropy = 8;
    }
    const lawn = new THREE.MeshStandardMaterial({
      map: grassMap,
      normalMap: grassNormal,
      color: "#b9c9a0",
      roughness: 1,
    });
    const paving = new THREE.MeshStandardMaterial({
      map: createNoiseTexture("#6a6c70", "#2a2c30", 8000),
      roughness: 0.9,
    });
    const pavers = new THREE.MeshStandardMaterial({ color: "#b8ab98", roughness: 0.9 });
    const hedge = new THREE.MeshStandardMaterial({
      color: "#35592f",
      roughness: 1,
      flatShading: true,
    });
    this.disposables.push(
      stucco,
      stuccoTex,
      wall,
      wallTex,
      stone,
      stoneTex,
      trim,
      frame,
      glass,
      darkGlass,
      wood,
      garageMat,
      lawn,
      grassMap,
      grassNormal,
      paving,
      pavers,
      hedge,
      this.roofMat,
      this.ridgeMat,
    );
    if (paving.map) this.disposables.push(paving.map);

    // ground
    const ground = this.mesh(new THREE.CircleGeometry(450, 64), lawn, false, true);
    ground.rotation.x = -Math.PI / 2;
    this.scene.add(ground);

    // driveway and front walk
    const flat = (w: number, d: number, mat: THREE.Material, x: number, y: number, z: number) => {
      const p = this.mesh(new THREE.PlaneGeometry(w, d), mat, false, true);
      p.rotation.x = -Math.PI / 2;
      p.position.set(x, y, z);
      this.scene.add(p);
    };
    flat(6, 26, paving, 11.5, 0.04, 17.5);
    flat(2, 22, pavers, 0, 0.06, 16);
    flat(400, 7, paving, 3, 0.05, 33.5);

    // ---- main block 16 x 6 x 10, hollow, with real window openings
    const lower = 2.4;
    const upperY = 4.5;
    const frontHoles: Hole[] = [
      [3.3, lower, 1.6, 2],
      [6.3, lower, 1.6, 2],
      [0, upperY, 1.5, 1.3],
      [3.3, upperY, 1.5, 1.3],
      [6.3, upperY, 1.5, 1.3],
    ];
    const sideZ = [-2.5, 2];
    const backX = [-5, -1.5, 2, 5.5];
    const addWall = (width: number, holes: Hole[], x: number, z: number, rotY: number) => {
      const m = this.mesh(wallGeometry(width, 6, holes), wall);
      m.position.set(x, 0, z);
      m.rotation.y = rotY;
      this.scene.add(m);
    };
    addWall(16, frontHoles, 0, 4.7, 0);
    addWall(
      16,
      backX.flatMap((x): Hole[] => [
        [-x, lower, 1.6, 2],
        [-x, upperY, 1.5, 1.3],
      ]),
      0,
      -4.7,
      Math.PI,
    );
    addWall(
      9.4,
      sideZ.flatMap((z): Hole[] => [
        [z, lower, 1.6, 2],
        [z, upperY, 1.5, 1.3],
      ]),
      -7.7,
      0,
      -Math.PI / 2,
    );
    addWall(9.4, [], 7.7, 0, Math.PI / 2);
    // stone plinth around the outside
    this.box(16.3, 1.4, 0.16, stone, 0, 0.7, 5.08);
    this.box(16.3, 1.4, 0.16, stone, 0, 0.7, -5.08);
    this.box(0.16, 1.4, 10.3, stone, -8.08, 0.7, 0);
    this.box(0.16, 1.4, 10.3, stone, 8.08, 0.7, 0);

    // ---- everything above the eaves
    this.parent = this.upper;
    this.box(16.4, 0.25, 10.4, trim, 0, 5.9, 0);
    const roof = new THREE.Group();
    roof.position.y = 6;
    const { geo: hipGeo, ridgeHalf, a, b } = hipRoofGeometry(17.4, 11.4, 4.3);
    roof.add(this.mesh(hipGeo, this.roofMat));
    const soffit = this.mesh(new THREE.PlaneGeometry(17.4, 11.4), trim, false, false);
    soffit.rotation.x = Math.PI / 2;
    soffit.position.y = -0.01;
    roof.add(soffit);
    const h = 4.3;
    this.beam(
      new THREE.Vector3(-ridgeHalf, h + 0.1, 0),
      new THREE.Vector3(ridgeHalf, h + 0.1, 0),
      0.36,
      0.24,
      this.ridgeMat,
      roof,
    );
    for (const [sx, sz] of [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ] as const) {
      this.beam(
        new THREE.Vector3(sx * a, 0.08, sz * b),
        new THREE.Vector3(sx * ridgeHalf, h + 0.08, 0),
        0.3,
        0.2,
        this.ridgeMat,
        roof,
      );
    }
    for (const [fw, fd, fx, fz] of [
      [17.6, 0.14, 0, b],
      [17.6, 0.14, 0, -b],
      [0.14, 11.6, a, 0],
      [0.14, 11.6, -a, 0],
    ] as const) {
      const f = this.mesh(new THREE.BoxGeometry(fw, 0.38, fd), trim);
      f.position.set(fx, -0.1, fz);
      roof.add(f);
    }
    this.upper.add(roof);

    const bayRoof = this.gableRoof(6, 7.4, 3.3, stucco, trim, { backEnd: false, overhang: 0.5 });
    bayRoof.position.set(-4.5, 6, 4.6);
    this.upper.add(bayRoof);
    this.window(-4.5, 7.4, 8.32, 0.9, 0.9, "z", frame, darkGlass, false);

    // dormers on the front hip slope
    for (const x of [1.6, 4.8]) {
      this.box(2.2, 2, 3.6, stucco, x, 8.1, 2.3);
      this.window(x, 8.15, 4.12, 1.2, 1.2, "z", frame, darkGlass);
      const dormerRoof = this.gableRoof(2.2, 3.6, 0.95, stucco, trim, {
        backEnd: false,
        overhang: 0.25,
      });
      dormerRoof.position.set(x, 9.1, 2.3);
      this.upper.add(dormerRoof);
    }

    // chimney
    this.box(1.5, 5.6, 1.5, stone, -5.6, 9.2, -2.2);
    this.box(1.8, 0.3, 1.8, trim, -5.6, 12.1, -2.2);
    this.box(0.5, 0.6, 0.5, frame, -5.85, 12.5, -2.2);
    this.box(0.5, 0.6, 0.5, frame, -5.35, 12.5, -2.2);
    this.parent = this.scene;

    // ---- projecting front gable bay
    this.box(6, 6, 3.4, stucco, -4.5, 3, 6.6);
    this.box(6.3, 1.4, 3.7, stone, -4.5, 0.7, 6.7);
    this.window(-4.5, 3.4, 8.32, 2.6, 4.2, "z", frame, darkGlass);

    // ---- garage wing
    this.box(7, 4.6, 8, stucco, 11.5, 2.3, 0.5);
    this.box(7.3, 1.1, 8.3, stone, 11.5, 0.55, 0.5);
    const garageRoof = this.gableRoof(7, 8, 2.7, stucco, trim, { overhang: 0.5 });
    garageRoof.position.set(11.5, 4.6, 0.5);
    this.scene.add(garageRoof);
    const garageDoor = this.box(5, 3.2, 0.2, garageMat, 11.5, 1.6, 4.55);
    garageDoor.castShadow = false;
    for (let i = 1; i < 4; i++) {
      const groove = this.mesh(new THREE.BoxGeometry(5, 0.05, 0.05), frame, false);
      groove.position.set(11.5, i * 0.8, 4.68);
      this.scene.add(groove);
    }
    this.box(5.4, 0.25, 0.4, trim, 11.5, 3.35, 4.6);
    this.window(11.5, 5.6, 4.56, 1.2, 0.8, "z", frame, darkGlass, false);

    // ---- front entry
    this.box(1.7, 3.1, 0.2, wood, 0, 1.55, 5.08);
    this.box(2.3, 0.3, 0.5, trim, 0, 3.3, 5.15);
    this.box(2.6, 0.2, 1.6, pavers, 0, 0.1, 5.8);

    // ---- windows on the main house
    for (const [x, y, w, hh] of frontHoles) this.window(x, y, 5.02, w, hh, "z", frame, glass);
    for (const z of sideZ) {
      this.window(-8.02, lower, z, 1.6, 2, "-x", frame, glass);
      this.window(-8.02, upperY, z, 1.5, 1.3, "-x", frame, glass);
    }
    for (const x of backX) {
      this.window(x, lower, -5.02, 1.6, 2, "-z", frame, glass);
      this.window(x, upperY, -5.02, 1.5, 1.3, "-z", frame, glass);
    }
    this.window(15.02, 2.4, 0.5, 1.6, 1.6, "x", frame, darkGlass);

    // ---- landscaping
    for (const [x, len] of [
      [-4.5, 6.6],
      [4.8, 5.8],
    ] as const) {
      const hg = this.mesh(new THREE.BoxGeometry(len, 1, 1), hedge);
      hg.position.set(x, 0.5, x < 0 ? 8.9 : 5.9);
      this.scene.add(hg);
    }
    const shrubSpots: [number, number, number][] = [
      [-8.6, 6, 0.9],
      [-1.4, 9.4, 0.7],
      [1.4, 6.6, 0.65],
      [8.4, 5.6, 0.8],
      [15.4, 5.2, 0.9],
      [-8.8, -4, 1],
      [15.6, -3.2, 1],
      [1.6, 14, 0.6],
      [1.6, 19, 0.6],
      [1.6, 24, 0.6],
    ];
    for (const [x, z, r] of shrubSpots) {
      const s = this.mesh(new THREE.IcosahedronGeometry(r, 2), hedge);
      s.position.set(x, r * 0.8, z);
      this.scene.add(s);
    }
    this.tree(-19, 8, 1.1);
    this.tree(-14, -9, 1.3, true);
    this.tree(21, -7, 1.2, true);
    this.tree(21, 12, 1);
    this.tree(-21, 20, 0.9, true);
    this.tree(4, -14, 1.2);
    this.tree(-9, 27, 0.8);
  }

  private buildInterior() {
    const m = (color: string, roughness = 0.8, metalness = 0) => {
      const mat = new THREE.MeshStandardMaterial({ color, roughness, metalness });
      this.track(mat);
      return mat;
    };
    const planks = createPlankTexture();
    planks.repeat.set(5, 3);
    const floorMat = new THREE.MeshStandardMaterial({ map: planks, roughness: 0.55 });
    this.disposables.push(planks, floorMat);
    const white = m("#f1eee8", 0.7);
    const oak = m("#a9773f", 0.6);
    const walnut = m("#5a3a22", 0.55);
    const fabric = m("#5f7387", 0.95);
    const cushion = m("#d9c9a8", 0.95);
    const dark = m("#1b1d22", 0.35, 0.4);
    const steel = m("#c9cdd2", 0.3, 0.8);
    const rug = m("#b5503c", 1);
    const rug2 = m("#3d5a80", 1);
    const linen = m("#f5f1ea", 0.9);
    const blanket = m("#c78a3b", 0.9);
    const leaf = m("#3f7a3a", 0.9);
    const pot = m("#c96f4a", 0.8);
    const shade = new THREE.MeshStandardMaterial({
      color: "#fff1d0",
      emissive: "#ffcf8a",
      emissiveIntensity: 1.6,
    });
    const screen = new THREE.MeshStandardMaterial({
      color: "#0a1020",
      emissive: "#3c6fd1",
      emissiveIntensity: 0.9,
    });
    this.disposables.push(shade, screen);

    // floors
    this.box(15.4, 0.1, 9.4, floorMat, 0, 0.1, 0);
    const F = 0.15;
    this.box(7.7, 0.22, 9.4, floorMat, -3.85, 3.5, 0);
    const U = 3.61;
    // railing along the open edge of the upper floor
    this.box(0.08, 0.08, 9.4, walnut, 0, U + 1, 0);
    for (let z = -4.4; z <= 4.4; z += 0.8) this.box(0.06, 1, 0.06, walnut, 0, U + 0.5, z);

    // stairs along the back wall, climbing toward the upper floor
    for (let i = 0; i < 12; i++) {
      const y = (i + 1) * (3.46 / 12);
      this.box(0.36, y, 1.2, oak, 4.2 - i * 0.36, F + y / 2 - 0.05, -3.95);
    }

    // ---- living room (double height, right half)
    this.box(3.4, 0.03, 3.2, rug, 5, F + 0.02, 0);
    this.box(0.95, 0.42, 2.6, fabric, 3.5, F + 0.21, 0);
    this.box(0.28, 0.5, 2.6, fabric, 3.14, F + 0.65, 0);
    this.box(0.95, 0.28, 0.26, fabric, 3.5, F + 0.55, 1.3);
    this.box(0.95, 0.28, 0.26, fabric, 3.5, F + 0.55, -1.3);
    for (const z of [-0.75, 0, 0.75]) this.box(0.5, 0.16, 0.66, cushion, 3.6, F + 0.5, z);
    this.box(1.5, 0.42, 0.9, fabric, 5.2, F + 0.21, -2.3);
    this.box(0.6, 0.06, 1.2, walnut, 5.2, F + 0.42, 0);
    for (const [dx, dz] of [
      [-0.25, -0.5],
      [0.25, -0.5],
      [-0.25, 0.5],
      [0.25, 0.5],
    ] as const) {
      this.box(0.05, 0.4, 0.05, walnut, 5.2 + dx, F + 0.2, dz);
    }
    this.box(0.4, 0.5, 2.2, walnut, 7.35, F + 0.25, 0);
    this.box(0.06, 1, 1.8, dark, 7.5, F + 1.35, 0);
    this.box(0.02, 0.9, 1.7, screen, 7.46, F + 1.35, 0);
    // bookshelf
    this.box(2, 2.2, 0.35, walnut, 6.2, F + 1.1, -4.45);
    const bookColors = ["#b23a48", "#2f6690", "#e9c46a", "#3a7d44", "#f4f1de", "#7d4e9e"];
    for (let row = 0; row < 4; row++) {
      for (let i = 0; i < 9; i++) {
        const c = bookColors[(row * 3 + i) % bookColors.length] ?? "#b23a48";
        this.box(
          0.16,
          0.34 + ((i * 7 + row) % 3) * 0.04,
          0.22,
          m(c, 0.8),
          5.42 + i * 0.195,
          F + 0.35 + row * 0.5,
          -4.33,
        );
      }
    }
    // floor lamp and plants
    this.box(0.04, 1.6, 0.04, steel, 2.9, F + 0.8, -2);
    const lampShade = this.mesh(
      new THREE.CylinderGeometry(0.16, 0.26, 0.34, 16),
      shade,
      false,
      false,
    );
    lampShade.position.set(2.9, F + 1.7, -2);
    this.scene.add(lampShade);
    const plant = (x: number, y: number, z: number, s: number) => {
      const p = this.mesh(new THREE.CylinderGeometry(0.22 * s, 0.16 * s, 0.4 * s, 12), pot);
      p.position.set(x, y + 0.2 * s, z);
      this.scene.add(p);
      for (const [dx, dy, dz, r] of [
        [0, 0.75, 0, 0.36],
        [0.16, 1.05, 0.08, 0.28],
        [-0.14, 1.0, -0.1, 0.26],
      ] as const) {
        const l = this.mesh(new THREE.IcosahedronGeometry(r * s, 1), leaf);
        l.position.set(x + dx * s, y + dy * s, z + dz * s);
        this.scene.add(l);
      }
    };
    plant(7.1, F, 4, 1.2);
    plant(0.7, F, 4.1, 1);

    // ---- dining and kitchen (under the upper floor)
    this.box(2.3, 0.07, 1.1, oak, -4, F + 0.76, 2);
    for (const [dx, dz] of [
      [-1, -0.45],
      [1, -0.45],
      [-1, 0.45],
      [1, 0.45],
    ] as const) {
      this.box(0.07, 0.74, 0.07, oak, -4 + dx, F + 0.37, 2 + dz);
    }
    for (const [cx, cz, back] of [
      [-4.6, 1.2, -1],
      [-3.4, 1.2, -1],
      [-4.6, 2.8, 1],
      [-3.4, 2.8, 1],
    ] as const) {
      this.box(0.44, 0.06, 0.44, walnut, cx, F + 0.46, cz);
      this.box(0.44, 0.5, 0.05, walnut, cx, F + 0.74, cz + back * 0.2);
      for (const [lx, lz] of [
        [-0.18, -0.18],
        [0.18, -0.18],
        [-0.18, 0.18],
        [0.18, 0.18],
      ] as const) {
        this.box(0.04, 0.44, 0.04, walnut, cx + lx, F + 0.22, cz + lz);
      }
    }
    this.box(4.6, 0.9, 0.62, white, -4.4, F + 0.45, -4.25);
    this.box(4.7, 0.06, 0.68, dark, -4.4, F + 0.93, -4.23);
    this.box(4.6, 0.7, 0.36, white, -4.4, F + 2.2, -4.4);
    this.box(0.8, 1.95, 0.72, steel, -7.2, F + 0.975, -4.2);
    this.box(1.9, 0.9, 0.8, white, -4.4, F + 0.45, -2.1);
    this.box(2.05, 0.06, 0.92, oak, -4.4, F + 0.93, -2.1);
    for (const x of [-4.9, -3.9]) {
      const stool = this.mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.06, 14), walnut);
      stool.position.set(x, F + 0.66, -1.4);
      this.scene.add(stool);
      this.box(0.05, 0.64, 0.05, steel, x, F + 0.32, -1.4);
    }

    // ---- bedroom (upper floor)
    this.box(3, 0.03, 2.4, rug2, -4.6, U + 0.02, 1.4);
    this.box(1.9, 0.34, 2.15, walnut, -5.4, U + 0.17, -3.3);
    this.box(1.8, 0.24, 2.05, linen, -5.4, U + 0.46, -3.3);
    this.box(1.84, 0.1, 1.2, blanket, -5.4, U + 0.6, -2.85);
    this.box(1.9, 1.05, 0.12, walnut, -5.4, U + 0.52, -4.42);
    for (const x of [-5.85, -4.95]) this.box(0.62, 0.14, 0.4, white, x, U + 0.64, -4.05);
    for (const x of [-6.7, -4.1]) {
      this.box(0.5, 0.5, 0.45, oak, x, U + 0.25, -4.2);
      const s = this.mesh(new THREE.CylinderGeometry(0.1, 0.15, 0.22, 12), shade, false, false);
      s.position.set(x, U + 0.72, -4.2);
      this.scene.add(s);
    }
    this.box(0.6, 2.1, 2.2, oak, -7.35, U + 1.05, 3);
    this.box(1.5, 0.06, 0.65, oak, -1.6, U + 0.76, -4.15);
    for (const x of [-2.3, -0.9]) this.box(0.06, 0.74, 0.6, oak, x, U + 0.37, -4.15);
    this.box(0.44, 0.06, 0.44, dark, -1.6, U + 0.48, -3.5);
    this.box(0.05, 0.46, 0.05, steel, -1.6, U + 0.24, -3.5);
    this.box(0.6, 0.38, 0.04, dark, -1.6, U + 1.05, -4.3);
    plant(-0.6, U, 4.1, 0.9);
  }

  private buildPeople() {
    const add = (look: FigureLook, baseY: number, walker?: Walker) => {
      const figure = createFigure(look, this.track);
      this.scene.add(figure.group);
      const person: Person = walker ? { figure, baseY, walker } : { figure, baseY };
      this.people.push(person);
      return figure;
    };
    // inside the house
    add(
      { height: 1.72, skin: "#d9a57c", top: "#2f5d8a", bottom: "#2b2f3a", hair: "#2a1b12" },
      0.15,
      createWalker(
        [
          [1.5, 3.6],
          [6.4, 3.6],
          [6.4, 2.2],
          [1.8, 2.3],
          [-1.5, 3.7],
          [-6.6, 3.7],
          [-6.6, -0.5],
          [-1.2, -0.5],
        ],
        1.05,
      ),
    );
    add(
      {
        height: 1.63,
        skin: "#eec3a0",
        top: "#c9566b",
        bottom: "#3b4a5e",
        hair: "#6b3f1d",
        ponytail: true,
      },
      0.15,
      createWalker(
        [
          [-6.4, -3.3],
          [-2.4, -3.3],
          [-1.2, -1.1],
          [-6.6, -1.1],
        ],
        0.9,
      ),
    );
    add(
      { height: 1.78, skin: "#b98058", top: "#e8e2d2", bottom: "#4a5a44", hair: "#0f0d0c" },
      3.61,
      createWalker(
        [
          [-6.6, 3.6],
          [-0.9, 3.6],
          [-0.9, 0.4],
          [-6.8, 0.2],
        ],
        0.85,
      ),
    );
    // a parent strolling on the driveway
    add(
      {
        height: 1.68,
        skin: "#e3b48f",
        top: "#fff",
        bottom: "#fff",
        hair: "#3b2416",
        dress: "#2f8f83",
        ponytail: true,
      },
      0.04,
      createWalker(
        [
          [10.2, 9],
          [10.2, 27],
          [12.8, 27],
          [12.8, 9],
        ],
        1.1,
      ),
    );
    // the children playing tag on the front lawn
    for (const look of KID_LOOKS) {
      const figure = createFigure(look, this.track);
      this.scene.add(figure.group);
      this.kids.push(figure);
    }
    // a ball left on the lawn
    const ballMat = new THREE.MeshStandardMaterial({ color: "#e94f37", roughness: 0.5 });
    this.track(ballMat);
    const ball = this.mesh(new THREE.SphereGeometry(0.22, 16, 12), ballMat);
    ball.position.set(-2.6, 0.22, 24.5);
    this.scene.add(ball);
  }

  private buildSurroundings() {
    // distant trees, so the drone has something to fly in over
    const count = 150;
    const trunkGeo = new THREE.CylinderGeometry(0.25, 0.35, 3, 6);
    const coneGeo = new THREE.ConeGeometry(2.2, 6.5, 8);
    const blobGeo = new THREE.IcosahedronGeometry(2.6, 1);
    const trunkMat = new THREE.MeshStandardMaterial({ color: "#4a3526", roughness: 1 });
    const pineMat = new THREE.MeshStandardMaterial({
      color: "#2f5a36",
      roughness: 0.95,
      flatShading: true,
    });
    const leafMat = new THREE.MeshStandardMaterial({
      color: "#4f7f3c",
      roughness: 0.95,
      flatShading: true,
    });
    this.disposables.push(trunkGeo, coneGeo, blobGeo, trunkMat, pineMat, leafMat);
    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
    const pines = new THREE.InstancedMesh(coneGeo, pineMat, count);
    const blobs = new THREE.InstancedMesh(blobGeo, leafMat, count);
    const dummy = new THREE.Object3D();
    let nPine = 0;
    let nBlob = 0;
    let n = 0;
    for (let i = 0; i < count; i++) {
      const ang = this.rand() * Math.PI * 2;
      const r = 58 + this.rand() * 210;
      const x = 3 + Math.sin(ang) * r;
      const z = Math.cos(ang) * r;
      // keep the street and the driveway clear
      if (Math.abs(z - 33.5) < 9) continue;
      const s = 0.7 + this.rand() * 0.45;
      dummy.rotation.set(0, this.rand() * 6, 0);
      dummy.scale.setScalar(s);
      dummy.position.set(x, 1.5 * s, z);
      dummy.updateMatrix();
      trunks.setMatrixAt(n++, dummy.matrix);
      if (this.rand() < 0.55) {
        dummy.position.set(x, 5.6 * s, z);
        dummy.updateMatrix();
        pines.setMatrixAt(nPine++, dummy.matrix);
      } else {
        dummy.position.set(x, 4.8 * s, z);
        dummy.updateMatrix();
        blobs.setMatrixAt(nBlob++, dummy.matrix);
      }
    }
    trunks.count = n;
    pines.count = nPine;
    blobs.count = nBlob;
    for (const im of [trunks, pines, blobs]) {
      im.instanceMatrix.needsUpdate = true;
      im.castShadow = false;
      this.scene.add(im);
    }

    // flower beds by the hedges
    const flowerGeo = new THREE.SphereGeometry(0.11, 6, 5);
    this.track(flowerGeo);
    for (const color of ["#f25f8a", "#ffd23f", "#ffffff", "#b784f0"]) {
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
      this.track(mat);
      const flowers = new THREE.InstancedMesh(flowerGeo, mat, 34);
      for (let i = 0; i < 34; i++) {
        const left = i % 2 === 0;
        const x = left ? -7.4 + this.rand() * 5.8 : 2.2 + this.rand() * 5.2;
        const z = (left ? 9.8 : 6.9) + this.rand() * 0.7;
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(0.7 + this.rand() * 0.8);
        dummy.position.set(x, 0.16 + this.rand() * 0.14, z);
        dummy.updateMatrix();
        flowers.setMatrixAt(i, dummy.matrix);
      }
      flowers.instanceMatrix.needsUpdate = true;
      this.scene.add(flowers);
    }

    // garden bench and mailbox
    const benchMat = new THREE.MeshStandardMaterial({ color: "#6b4a2e", roughness: 0.7 });
    const metal = new THREE.MeshStandardMaterial({
      color: "#2b2d31",
      roughness: 0.4,
      metalness: 0.7,
    });
    this.disposables.push(benchMat, metal);
    this.box(1.8, 0.08, 0.5, benchMat, -17.5, 0.5, 15);
    this.box(1.8, 0.5, 0.07, benchMat, -17.5, 0.85, 14.77);
    for (const x of [-18.3, -16.7]) this.box(0.08, 0.5, 0.5, metal, x, 0.25, 15);
    this.box(0.1, 1.1, 0.1, benchMat, 7.6, 0.55, 29);
    this.box(0.3, 0.26, 0.5, metal, 7.6, 1.2, 29);
  }

  private placeFigure(
    f: Figure,
    x: number,
    y: number,
    z: number,
    vx: number,
    vz: number,
    dt: number,
  ) {
    const speed = Math.hypot(vx, vz);
    f.group.position.set(x, y, z);
    if (speed > 0.15) {
      const want = Math.atan2(vx, vz);
      let diff = want - f.group.rotation.y;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      f.group.rotation.y += diff * Math.min(1, dt * 9);
    }
    poseFigure(f, speed, dt);
  }

  private stepPeople(dt: number) {
    stepTagGame(this.tag, dt);
    this.kids.forEach((f, i) => {
      const r = this.tag.runners[i];
      if (r) this.placeFigure(f, r.x, 0, r.z, r.vx, r.vz, dt);
    });
    for (const p of this.people) {
      const w = p.walker;
      if (!w) continue;
      stepWalker(w, dt, this.rand);
      this.placeFigure(p.figure, w.x, p.baseY, w.z, w.vx, w.vz, dt);
    }
  }

  private tick = () => {
    const now = performance.now();
    const dt = Math.min((now - (this.lastTick || now)) / 1000, 0.05);
    this.lastTick = now;
    this.stepPeople(dt);
    if (this.colorStart >= 0) {
      const t = Math.min((now - this.colorStart) / 600, 1);
      const e = easeInOut(t);
      this.roofMat.color.lerpColors(this.colorFrom, this.colorTo, e);
      this.ridgeMat.color.copy(this.roofMat.color).multiplyScalar(0.7);
      if (t >= 1) this.colorStart = -1;
    }
    if (this.drone) {
      const d = this.drone;
      const u = Math.min((now - d.start) / d.duration, 1);
      const p = dronePose(u);
      this.camera.position.set(p.x, p.y, p.z);
      this.camera.lookAt(p.tx, p.ty, p.tz);
      this.controls.target.set(p.tx, p.ty, p.tz);
      if (u >= 1) {
        this.drone = null;
        this.controls.enabled = true;
        d.onDone();
      }
    } else {
      if (this.flight) {
        const f = this.flight;
        const t = Math.min((now - f.start) / f.duration, 1);
        const e = easeInOut(t);
        this.camera.position.lerpVectors(f.fromPos, f.toPos, e);
        // arc the camera upward mid-flight for a drone feel
        this.camera.position.y += Math.sin(e * Math.PI) * 4;
        this.controls.target.lerpVectors(f.fromTarget, f.toTarget, e);
        if (t >= 1) {
          this.flight = null;
          f.onDone?.();
        }
      }
      this.controls.update();
    }
    this.renderer.render(this.scene, this.camera);
  };

  setRoofColor(hex: string) {
    this.colorFrom.copy(this.roofMat.color);
    this.colorTo.set(hex);
    this.colorStart = performance.now();
  }

  setView(view: CameraView) {
    this.controls.autoRotate = false;
    this.upper.visible = view !== "inside";
    const target = VIEWS[view];
    const flight: Flight = {
      fromPos: this.camera.position.clone(),
      toPos: target.pos.clone(),
      fromTarget: this.controls.target.clone(),
      toTarget: target.target.clone(),
      start: performance.now(),
      duration: 1700,
    };
    if (view === "tour") flight.onDone = () => (this.controls.autoRotate = true);
    this.flight = flight;
  }

  stopTour() {
    this.controls.autoRotate = false;
  }

  /** Fly the cinematic drone shot. Resolves when it ends or is stopped. */
  playDroneShot(seconds: number): Promise<void> {
    this.stopDroneShot();
    this.flight = null;
    this.controls.autoRotate = false;
    this.controls.enabled = false;
    this.upper.visible = true;
    this.renderer.setAnimationLoop(this.tick);
    return new Promise((resolve) => {
      this.drone = { start: performance.now(), duration: seconds * 1000, onDone: resolve };
    });
  }

  stopDroneShot() {
    const d = this.drone;
    if (!d) return;
    this.drone = null;
    this.controls.enabled = true;
    d.onDone();
  }

  /** Fly the drone shot while recording the picture. Resolves with the video file. */
  async recordDroneShot(seconds: number): Promise<{ blob: Blob; extension: "mp4" | "webm" }> {
    const canvas = this.renderer.domElement;
    if (typeof MediaRecorder === "undefined" || typeof canvas.captureStream !== "function") {
      throw new Error("recording-unsupported");
    }
    const mime = [
      "video/mp4;codecs=avc1.42E01E",
      "video/mp4",
      "video/webm;codecs=vp9",
      "video/webm",
    ].find((t) => MediaRecorder.isTypeSupported(t));
    if (!mime) throw new Error("recording-unsupported");
    const stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 10_000_000 });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };
    const stopped = new Promise<void>((resolve) => {
      recorder.onstop = () => resolve();
    });
    recorder.start(500);
    await this.playDroneShot(seconds);
    recorder.stop();
    await stopped;
    stream.getTracks().forEach((t) => t.stop());
    const extension = mime.startsWith("video/mp4") ? "mp4" : "webm";
    return { blob: new Blob(chunks, { type: mime.split(";")[0] ?? mime }), extension };
  }

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.container;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  dispose() {
    this.disposed = true;
    this.stopDroneShot();
    this.renderer.setAnimationLoop(null);
    this.resizeObserver.disconnect();
    this.intersectionObserver.disconnect();
    this.controls.dispose();
    this.disposables.forEach((d) => d.dispose());
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
