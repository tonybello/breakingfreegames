import * as THREE from "three";
import {
  AREA_INFO,
  DOOR_LINKS,
  ROOM_HEIGHT,
  ROOM_WIDTH,
  WALL,
  obstaclesFor,
  type AreaId,
  type DoorLink,
  type Side,
} from "@bfg/shared";
import { PX, WALL_HEIGHT, gameToWorld } from "./space.js";

export interface AreaTheme {
  floor: number;
  wall: number;
  trim: number;
  fog: number;
  sky: number;
}

export const AREA_THEME: Record<AreaId, AreaTheme> = {
  "cell-block": { floor: 0x3c414c, wall: 0x6e7586, trim: 0x2a2e38, fog: 0x12141c, sky: 0x171b26 },
  yard: { floor: 0x4d5c3c, wall: 0x8d846f, trim: 0x2c3324, fog: 0x1a2216, sky: 0x243026 },
  workshop: { floor: 0x4a3c30, wall: 0x7c6854, trim: 0x2a2118, fog: 0x18140f, sky: 0x241c16 },
  "server-core": { floor: 0x1b2736, wall: 0x41556e, trim: 0x101820, fog: 0x0c1218, sky: 0x101820 },
  "outer-gate": { floor: 0x3c362f, wall: 0x75685a, trim: 0x241c16, fog: 0x1a1612, sky: 0x2a2218 },
};

export function standardMaterial(color: number, extras?: { roughness?: number; metalness?: number; emissive?: number }): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: extras?.roughness ?? 0.78,
    metalness: extras?.metalness ?? 0.04,
    emissive: extras?.emissive ?? 0x000000,
    emissiveIntensity: extras?.emissive ? 0.6 : 0,
  });
}

export function makeLabel(text: string): THREE.Sprite {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.Sprite();
  ctx.fillStyle = "rgba(8, 10, 16, 0.78)";
  ctx.fillRect(16, 16, 480, 64);
  ctx.font = "600 36px Segoe UI, sans-serif";
  ctx.fillStyle = "#F6A31A";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 48);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(1.7, 0.32, 1);
  sprite.position.y = 2.15;
  return sprite;
}

function stoneTexture(base: number, courses: boolean): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);
  const red = (base >> 16) & 255;
  const green = (base >> 8) & 255;
  const blue = base & 255;
  ctx.fillStyle = `rgb(${red}, ${green}, ${blue})`;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 700; i += 1) {
    const shade = Math.random() * 40 - 20;
    ctx.fillStyle = `rgba(${shade > 0 ? 255 : 0}, ${shade > 0 ? 255 : 0}, ${shade > 0 ? 255 : 0}, ${Math.abs(shade) / 400})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 2);
  }
  ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
  ctx.lineWidth = 3;
  if (courses) {
    for (let y = 0; y <= 256; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
    for (let row = 0; row < 8; row += 1) {
      const offset = row % 2 === 0 ? 0 : 64;
      for (let x = offset; x <= 256; x += 128) {
        ctx.beginPath();
        ctx.moveTo(x, row * 32);
        ctx.lineTo(x, row * 32 + 32);
        ctx.stroke();
      }
    }
  } else {
    ctx.strokeRect(4, 4, 120, 120);
    ctx.strokeRect(132, 4, 120, 120);
    ctx.strokeRect(4, 132, 120, 120);
    ctx.strokeRect(132, 132, 120, 120);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

function box(w: number, h: number, d: number, material: THREE.Material, x: number, y: number, z: number): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function addFloorAndWalls(areaId: AreaId, parent: THREE.Group, colliders: THREE.Object3D[]): void {
  const theme = AREA_THEME[areaId];
  const floorTex = stoneTexture(theme.floor, false);
  floorTex.repeat.set(ROOM_WIDTH / PX / 1.6, ROOM_HEIGHT / PX / 1.6);
  const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.9, metalness: 0.02 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_WIDTH / PX, ROOM_HEIGHT / PX), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  parent.add(floor);

  const wallTex = stoneTexture(theme.wall, true);
  wallTex.repeat.set(2, 1);
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.86, metalness: 0.02 });
  const trim = standardMaterial(theme.trim, { roughness: 0.5, metalness: 0.2 });

  const placeWall = (x: number, y: number, w: number, h: number) => {
    const center = gameToWorld(x + w / 2, y + h / 2);
    const mesh = box(w / PX, WALL_HEIGHT, h / PX, wallMat, center.x, WALL_HEIGHT / 2, center.z);
    parent.add(mesh);
    colliders.push(mesh);
    const cap = box(w / PX, 0.08, h / PX, trim, center.x, WALL_HEIGHT + 0.04, center.z);
    parent.add(cap);
  };

  const open = new Set(DOOR_LINKS.filter((link) => link.from === areaId).map((link) => link.side));
  const southY = ROOM_HEIGHT - WALL;
  const eastX = ROOM_WIDTH - WALL;
  if (open.has("north")) {
    placeWall(0, 0, 420, WALL);
    placeWall(540, 0, 420, WALL);
  } else placeWall(0, 0, ROOM_WIDTH, WALL);
  if (open.has("south")) {
    placeWall(0, southY, 420, WALL);
    placeWall(540, southY, 420, WALL);
  } else placeWall(0, southY, ROOM_WIDTH, WALL);
  if (open.has("west")) {
    placeWall(0, 0, WALL, 220);
    placeWall(0, 340, WALL, 200);
  } else placeWall(0, 0, WALL, ROOM_HEIGHT);
  if (open.has("east")) {
    placeWall(eastX, 0, WALL, 220);
    placeWall(eastX, 340, WALL, 200);
  } else placeWall(eastX, 0, WALL, ROOM_HEIGHT);
}

function gapCenter(side: Side): { x: number; y: number } {
  if (side === "east") return { x: ROOM_WIDTH - WALL / 2, y: 280 };
  if (side === "west") return { x: WALL / 2, y: 280 };
  if (side === "north") return { x: 480, y: WALL / 2 };
  return { x: 480, y: ROOM_HEIGHT - WALL / 2 };
}

export interface DoorView {
  hinge: THREE.Group;
  slab: THREE.Mesh;
  lamp: THREE.Mesh;
  requirement: DoorLink["requirement"];
}

export function addDoor(link: DoorLink, open: boolean, parent: THREE.Group): DoorView {
  const center = gameToWorld(gapCenter(link.side).x, gapCenter(link.side).y);
  const root = new THREE.Group();
  root.position.set(center.x, 0, center.z);
  if (link.side === "north") root.rotation.y = Math.PI / 2;
  if (link.side === "south") root.rotation.y = -Math.PI / 2;
  if (link.side === "west") root.rotation.y = Math.PI;

  const frame = standardMaterial(0x2b313c, { roughness: 0.45, metalness: 0.35 });
  const width = 1.35;
  root.add(box(0.12, 2.35, 0.12, frame, 0, 1.15, -width / 2));
  root.add(box(0.12, 2.35, 0.12, frame, 0, 1.15, width / 2));
  root.add(box(0.14, 0.12, width + 0.12, frame, 0, 2.32, 0));

  const hinge = new THREE.Group();
  hinge.position.set(0, 0, -width / 2 + 0.08);
  const slabMat = standardMaterial(open ? 0x2f6f68 : 0x7a3144, { roughness: 0.4, metalness: 0.25, emissive: open ? 0x0c3a34 : 0x3a1020 });
  const slab = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.15, width - 0.18), slabMat);
  slab.position.set(0, 1.12, (width - 0.18) / 2);
  slab.castShadow = true;
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.04), standardMaterial(0xe6c98a, { metalness: 0.6, roughness: 0.3 }));
  handle.position.set(-0.05, 1.05, width - 0.42);
  hinge.add(slab, handle);
  hinge.rotation.y = open ? -1.15 : 0;
  root.add(hinge);

  const lamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 10, 8),
    standardMaterial(open ? 0x3ee0c5 : 0xff4d8d, { emissive: open ? 0x3ee0c5 : 0xff4d8d, roughness: 0.3 }),
  );
  lamp.position.set(-0.12, 1.5, 0);
  root.add(lamp);
  const label = makeLabel(AREA_INFO[link.to].name);
  label.position.set(0, 2.55, 0);
  root.add(label);
  parent.add(root);
  return { hinge, slab, lamp, requirement: link.requirement };
}

export function setDoorOpen(door: DoorView, open: boolean, dt: number): void {
  const target = open ? -1.15 : 0;
  door.hinge.rotation.y += (target - door.hinge.rotation.y) * Math.min(1, dt * 6);
  const slabMat = door.slab.material as THREE.MeshStandardMaterial;
  const lampMat = door.lamp.material as THREE.MeshStandardMaterial;
  const color = open ? 0x2f6f68 : 0x7a3144;
  const glow = open ? 0x3ee0c5 : 0xff4d8d;
  slabMat.color.setHex(color);
  slabMat.emissive.setHex(open ? 0x0c3a34 : 0x3a1020);
  lampMat.color.setHex(glow);
  lampMat.emissive.setHex(glow);
}

export function addFurniture(areaId: AreaId, parent: THREE.Group): void {
  const wood = standardMaterial(0x5c4634, { roughness: 0.7 });
  const metal = standardMaterial(0x2c3342, { metalness: 0.4, roughness: 0.4 });
  const cloth = standardMaterial(0x3d4a62);
  for (const obstacle of obstaclesFor(areaId)) {
    const center = gameToWorld(obstacle.x + obstacle.w / 2, obstacle.y + obstacle.h / 2);
    if (areaId === "cell-block") {
      parent.add(box(obstacle.w / PX, 0.42, obstacle.h / PX, metal, center.x, 0.21, center.z));
      parent.add(box((obstacle.w / PX) * 0.92, 0.12, (obstacle.h / PX) * 0.86, cloth, center.x, 0.48, center.z));
      parent.add(box(0.28, 0.1, 0.18, standardMaterial(0xd7d3c8), center.x - 0.45, 0.58, center.z));
      continue;
    }
    if (areaId === "server-core") {
      const rack = box(obstacle.w / PX, 1.8, obstacle.h / PX, metal, center.x, 0.9, center.z);
      parent.add(rack);
      const light = standardMaterial(0x3ee0c5, { emissive: 0x147a86 });
      parent.add(box(obstacle.w / PX * 0.7, 0.06, 0.04, light, center.x, 1.2, center.z + obstacle.h / PX / 2));
      continue;
    }
    const height = areaId === "yard" ? 0.7 : 0.9;
    parent.add(box(obstacle.w / PX, height, obstacle.h / PX, areaId === "workshop" ? wood : metal, center.x, height / 2, center.z));
  }
}

export function addTerminal(parent: THREE.Group, x: number, y: number, screen: number): THREE.Group {
  const spot = gameToWorld(x, y);
  const group = new THREE.Group();
  group.position.set(spot.x, 0, spot.z);
  const desk = standardMaterial(0x2a3140, { metalness: 0.2, roughness: 0.5 });
  group.add(box(0.7, 0.75, 0.4, desk, 0, 0.38, 0));
  const panel = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.34, 0.04),
    standardMaterial(screen, { emissive: screen, roughness: 0.25, metalness: 0.1 }),
  );
  panel.position.set(0, 1.15, -0.02);
  panel.castShadow = true;
  group.add(panel);
  parent.add(group);
  return group;
}

export function addBook(parent: THREE.Group, x: number, y: number): THREE.Group {
  const spot = gameToWorld(x, y);
  const group = new THREE.Group();
  group.position.set(spot.x, 0, spot.z);
  group.add(box(0.36, 0.85, 0.36, standardMaterial(0x3a332c), 0, 0.42, 0));
  group.add(box(0.28, 0.06, 0.38, standardMaterial(0xc4a15a, { roughness: 0.45 }), 0, 0.9, 0));
  group.add(box(0.26, 0.045, 0.34, standardMaterial(0xf4efe4), 0, 0.94, 0));
  parent.add(group);
  return group;
}

export function addSafe(parent: THREE.Group, x: number, y: number): THREE.Group {
  const spot = gameToWorld(x, y);
  const group = new THREE.Group();
  group.position.set(spot.x, 0, spot.z);
  group.add(box(0.55, 0.7, 0.45, standardMaterial(0x242a36, { metalness: 0.55, roughness: 0.35 }), 0, 0.55, 0));
  const dial = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.07, 0.04, 16),
    standardMaterial(0xe6c98a, { metalness: 0.7, roughness: 0.25 }),
  );
  dial.rotation.x = Math.PI / 2;
  dial.position.set(0.1, 0.58, 0.24);
  group.add(dial);
  parent.add(group);
  return group;
}

export function addCrate(parent: THREE.Group, x: number, y: number): THREE.Group {
  const spot = gameToWorld(x, y);
  const group = new THREE.Group();
  group.position.set(spot.x, 0.28, spot.z);
  group.add(box(0.42, 0.42, 0.42, standardMaterial(0x8a6a3c, { roughness: 0.7 }), 0, 0, 0));
  parent.add(group);
  return group;
}

export function addBench(parent: THREE.Group, x: number, y: number): THREE.Group {
  const spot = gameToWorld(x, y);
  const group = new THREE.Group();
  group.position.set(spot.x, 0, spot.z);
  const wood = standardMaterial(0x6a4e34);
  group.add(box(1.1, 0.1, 0.55, wood, 0, 0.85, 0));
  group.add(box(0.1, 0.85, 0.1, wood, -0.45, 0.42, -0.2));
  group.add(box(0.1, 0.85, 0.1, wood, 0.45, 0.42, -0.2));
  group.add(box(0.1, 0.85, 0.1, wood, -0.45, 0.42, 0.2));
  group.add(box(0.1, 0.85, 0.1, wood, 0.45, 0.42, 0.2));
  parent.add(group);
  return group;
}

export function addGate(parent: THREE.Group, x: number, y: number, ready: boolean): { group: THREE.Group; leaves: THREE.Mesh[] } {
  const spot = gameToWorld(x, y);
  const group = new THREE.Group();
  group.position.set(spot.x, 0, spot.z);
  const stone = standardMaterial(0x4a453e, { roughness: 0.8 });
  group.add(box(0.28, 2.8, 0.28, stone, 0, 1.4, -0.85));
  group.add(box(0.28, 2.8, 0.28, stone, 0, 1.4, 0.85));
  group.add(box(0.32, 0.22, 2, stone, 0, 2.75, 0));
  const leafMat = standardMaterial(ready ? 0xc6a15a : 0x7a3144, {
    metalness: 0.35,
    roughness: 0.4,
    emissive: ready ? 0x5a3e12 : 0x3a1020,
  });
  const left = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.3, 0.7), leafMat);
  const right = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.3, 0.7), leafMat.clone());
  left.position.set(0, 1.2, -0.38);
  right.position.set(0, 1.2, 0.38);
  left.castShadow = true;
  right.castShadow = true;
  group.add(left, right);
  parent.add(group);
  return { group, leaves: [left, right] };
}

export function addMark(parent: THREE.Group, x: number, y: number): THREE.Mesh {
  const spot = gameToWorld(x, y);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.035, 8, 24),
    standardMaterial(0xf5c16c, { emissive: 0xf5c16c, roughness: 0.35, metalness: 0.2 }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.set(spot.x, 0.04, spot.z);
  parent.add(ring);
  return ring;
}

export function addGuideRing(): THREE.Mesh {
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.03, 8, 28),
    standardMaterial(0xf5c16c, { emissive: 0xf5c16c, roughness: 0.3 }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.05;
  return ring;
}
