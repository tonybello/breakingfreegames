import * as THREE from "three";

export interface PersonLook {
  shirt: number;
  pants: number;
  hair: number;
  skin: number;
  shoe: number;
  scale?: number;
  coat?: boolean;
  emissive?: number;
  opacity?: number;
  hairStyle?: "short" | "tied" | "buzz";
}

export interface PersonRig {
  group: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  torso: THREE.Group;
  chains?: THREE.Mesh;
}

function surface(color: number, extras?: { emissive?: number; opacity?: number; roughness?: number }): THREE.MeshStandardMaterial {
  const opacity = extras?.opacity ?? 1;
  return new THREE.MeshStandardMaterial({
    color,
    roughness: extras?.roughness ?? 0.62,
    metalness: 0.05,
    emissive: extras?.emissive ?? 0x000000,
    emissiveIntensity: extras?.emissive ? 0.55 : 0,
    transparent: opacity < 1,
    opacity,
  });
}

function limb(width: number, height: number, depth: number, material: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  mesh.position.y = -height / 2;
  mesh.castShadow = true;
  return mesh;
}

export function makePerson(look: PersonLook, chained = false): PersonRig {
  const group = new THREE.Group();
  group.scale.setScalar(look.scale ?? 1);
  const opacity = look.opacity;
  const skin = surface(look.skin, { opacity, roughness: 0.55 });
  const cloth = surface(look.shirt, { emissive: look.emissive, opacity });
  const pants = surface(look.pants, { opacity });
  const shoes = surface(look.shoe, { opacity, roughness: 0.4 });
  const hairMat = surface(look.hair, { opacity, roughness: 0.75 });

  const torso = new THREE.Group();
  torso.position.y = 0.98;
  const chestHeight = look.coat ? 0.62 : 0.5;
  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.42, chestHeight, 0.22), cloth);
  chest.castShadow = true;
  chest.position.y = chestHeight / 2;
  torso.add(chest);
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.12), skin);
  neck.position.y = chestHeight + 0.04;
  neck.castShadow = true;
  torso.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 14), skin);
  head.position.y = chestHeight + 0.24;
  head.castShadow = true;
  torso.add(head);
  const eyeMat = surface(0x1a1c22, { roughness: 0.3 });
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), eyeMat);
    eye.position.set(side * 0.055, chestHeight + 0.26, 0.14);
    torso.add(eye);
  }
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(look.hairStyle === "buzz" ? 0.15 : 0.168, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    hairMat,
  );
  hair.position.y = chestHeight + 0.28;
  hair.castShadow = true;
  torso.add(hair);
  if (look.hairStyle === "tied") {
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.08), hairMat);
    tail.position.set(0, chestHeight + 0.12, -0.14);
    tail.castShadow = true;
    torso.add(tail);
  }

  const armL = new THREE.Group();
  const armR = new THREE.Group();
  armL.position.set(-0.28, chestHeight - 0.02, 0);
  armR.position.set(0.28, chestHeight - 0.02, 0);
  armL.add(limb(0.1, 0.5, 0.1, cloth));
  armR.add(limb(0.1, 0.5, 0.1, cloth));
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), skin);
  const handR = handL.clone();
  handL.position.y = -0.54;
  handR.position.y = -0.54;
  armL.add(handL);
  armR.add(handR);
  torso.add(armL, armR);

  const legL = new THREE.Group();
  const legR = new THREE.Group();
  legL.position.set(-0.1, 0.96, 0);
  legR.position.set(0.1, 0.96, 0);
  legL.add(limb(0.13, 0.78, 0.14, pants));
  legR.add(limb(0.13, 0.78, 0.14, pants));
  const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.22), shoes);
  const shoeR = shoeL.clone();
  shoeL.position.set(0, -0.82, 0.03);
  shoeR.position.set(0, -0.82, 0.03);
  shoeL.castShadow = true;
  shoeR.castShadow = true;
  legL.add(shoeL);
  legR.add(shoeR);

  let chains: THREE.Mesh | undefined;
  if (chained) {
    chains = new THREE.Mesh(
      new THREE.TorusGeometry(0.2, 0.025, 8, 18),
      surface(0xb7c0d4, { roughness: 0.28, opacity }),
    );
    chains.rotation.x = Math.PI / 2;
    chains.position.y = 1.15;
    chains.castShadow = true;
    group.add(chains);
  }

  group.add(torso, legL, legR);
  return { group, legL, legR, armL, armR, torso, chains };
}

export function posePerson(rig: PersonRig, time: number, moving: boolean): void {
  const swing = moving ? Math.sin(time * 8) * 0.65 : 0;
  rig.legL.rotation.x = swing;
  rig.legR.rotation.x = -swing;
  rig.armL.rotation.x = -swing * 0.75;
  rig.armR.rotation.x = swing * 0.75;
  rig.torso.position.y = 0.98 + Math.sin(time * (moving ? 8 : 2)) * (moving ? 0.025 : 0.012);
}

export function faceYaw(current: number, dx: number, dz: number, dt: number): number {
  if (dx * dx + dz * dz < 1e-6) return current;
  const target = Math.atan2(dx, dz);
  const delta = Math.atan2(Math.sin(target - current), Math.cos(target - current));
  const maxStep = dt * 8;
  return current + Math.max(-maxStep, Math.min(maxStep, delta));
}
