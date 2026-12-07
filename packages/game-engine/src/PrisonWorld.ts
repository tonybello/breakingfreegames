import * as THREE from "three";
import type { AreaId, CitizenId, Interactable, MarkId, NpcId, PrisonBreakSave } from "@bfg/shared";
import {
  DOOR_LINKS,
  findClosestInteractable,
  guideTarget,
  interactablesFor,
  requirementHint,
  requirementMet,
  rescueCount,
} from "@bfg/shared";
import { consumeInteract, controlBus, resetControlBus } from "./controlBus.js";
import { combineAxes } from "./movement.js";
import { faceYaw, makePerson, posePerson, type PersonLook, type PersonRig } from "./people.js";
import {
  AREA_THEME,
  addBench,
  addBook,
  addCrate,
  addDoor,
  addFloorAndWalls,
  addFurniture,
  addGate,
  addGuideRing,
  addMark,
  addSafe,
  addTerminal,
  makeLabel,
  setDoorOpen,
  standardMaterial,
  type DoorView,
} from "./scenery.js";
import { gameToWorld, positionBlocked, worldToGame } from "./space.js";
import type { GameHooks } from "./types.js";

const SPEED = 220;

const LOOKS: Record<NpcId | CitizenId | "player", PersonLook> = {
  player: { shirt: 0x1aa88a, pants: 0x1c2430, hair: 0x2a2118, skin: 0xc9956a, shoe: 0x14181c, hairStyle: "short" },
  nova: { shirt: 0xc4a574, pants: 0x2c241c, hair: 0x6a5640, skin: 0xd7a57a, shoe: 0x2a2118, coat: true, hairStyle: "tied", scale: 1.04 },
  rex: { shirt: 0x3d6b3a, pants: 0x243024, hair: 0x1a1a1a, skin: 0x8d5a3c, shoe: 0x141810, hairStyle: "buzz", scale: 1.08 },
  quill: { shirt: 0xc47a3a, pants: 0x2a2420, hair: 0x4a3020, skin: 0xe0b08a, shoe: 0x2a2118, hairStyle: "short" },
  bit: { shirt: 0x2a9bb5, pants: 0x1a2430, hair: 0x111820, skin: 0xb98060, shoe: 0x12161c, hairStyle: "buzz", scale: 0.94 },
  warden: { shirt: 0x5a2860, pants: 0x1a121c, hair: 0xc8c8d0, skin: 0xd0b090, shoe: 0x1a1218, emissive: 0x401848, opacity: 0.84, hairStyle: "short", scale: 1.06 },
  lina: { shirt: 0xd45d7a, pants: 0x2a2030, hair: 0x3a2418, skin: 0xe0b08a, shoe: 0x2a2030, hairStyle: "tied" },
  omar: { shirt: 0x3a6ea5, pants: 0x1e2430, hair: 0x201810, skin: 0xc98858, shoe: 0x14181c, hairStyle: "short" },
  sable: { shirt: 0x7a5ae0, pants: 0x1c1830, hair: 0x101014, skin: 0xd7a57a, shoe: 0x16141e, hairStyle: "buzz" },
};

interface Actor {
  rig: PersonRig;
  gameX: number;
  gameY: number;
}

interface FadeOut {
  group: THREE.Object3D;
  life: number;
}

interface Spark {
  mesh: THREE.Mesh;
  velocity: THREE.Vector3;
  life: number;
}

export class PrisonWorld {
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(68, 1, 0.12, 80);
  private readonly renderer: THREE.WebGLRenderer;
  private readonly room = new THREE.Group();
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  private readonly keys = new Set<string>();
  private readonly colliders: THREE.Object3D[] = [];
  private readonly citizens = new Map<CitizenId, Actor>();
  private readonly npcs: Actor[] = [];
  private readonly doors: DoorView[] = [];
  private readonly fades: FadeOut[] = [];
  private readonly sparks: Spark[] = [];
  private readonly rescued = new Set<CitizenId>();
  private playerRig: PersonRig;
  private playerYaw = 0;
  private areaId?: AreaId;
  private feetX = 220;
  private feetY = 340;
  private sentX = 0;
  private sentY = 0;
  private syncAt = 0;
  private lastPrompt = "";
  private lastFrame = performance.now();
  private shake = 0;
  private cameraReady = false;
  private departed = false;
  private guide: THREE.Mesh;
  private beacon: THREE.Mesh;
  private book?: THREE.Object3D;
  private cache?: THREE.Object3D;
  private gateLeaves: THREE.Mesh[] = [];
  private marks = new Map<MarkId, THREE.Object3D>();
  private resize: ResizeObserver;
  private destroyed = false;

  constructor(
    private readonly parent: HTMLElement,
    private readonly hooks: GameHooks,
  ) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.domElement.style.width = "100%";
    this.renderer.domElement.style.height = "100%";
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.touchAction = "none";
    this.parent.appendChild(this.renderer.domElement);

    const sun = new THREE.DirectionalLight(0xfff1dd, 1.45);
    sun.position.set(7, 11, 5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 32;
    sun.shadow.camera.left = -12;
    sun.shadow.camera.right = 12;
    sun.shadow.camera.top = 12;
    sun.shadow.camera.bottom = -12;
    this.scene.add(sun, new THREE.HemisphereLight(0xc5d4ee, 0x3a3328, 0.55), new THREE.AmbientLight(0x6a7388, 0.35));
    this.scene.add(this.room);

    this.playerRig = makePerson(LOOKS.player);
    this.scene.add(this.playerRig.group);
    this.beacon = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.08),
      standardMaterial(0xf5c16c, { emissive: 0xf5c16c, roughness: 0.3 }),
    );
    this.beacon.visible = false;
    this.playerRig.group.add(this.beacon);
    this.beacon.position.y = 2.05;
    this.guide = addGuideRing();
    this.guide.visible = false;
    this.scene.add(this.guide);

    resetControlBus();
    this.resize = new ResizeObserver(() => this.fit());
    this.resize.observe(this.parent);
    this.fit();
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);
    this.renderer.domElement.addEventListener("pointerdown", this.onPointer);
    this.refreshFromSave();
    this.renderer.setAnimationLoop(this.frame);
  }

  refreshFromSave(): void {
    const save = this.hooks.getState();
    if (save.areaId !== this.areaId) {
      this.buildRoom(save);
      return;
    }
    this.paint(save);
  }

  destroy(removeCanvas = true): void {
    this.destroyed = true;
    this.renderer.setAnimationLoop(null);
    this.resize.disconnect();
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.onBlur);
    this.renderer.domElement.removeEventListener("pointerdown", this.onPointer);
    resetControlBus();
    if (removeCanvas) this.renderer.domElement.remove();
    this.renderer.dispose();
  }

  private fit(): void {
    const width = Math.max(1, this.parent.clientWidth);
    const height = Math.max(1, this.parent.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    if (isTyping(event)) return;
    if (event.code === "ArrowUp" || event.code === "ArrowDown" || event.code === "ArrowLeft" || event.code === "ArrowRight" || event.code === "Space") {
      event.preventDefault();
    }
    if (!event.repeat) this.keys.add(event.code);
  };

  private readonly onKeyUp = (event: KeyboardEvent): void => {
    this.keys.delete(event.code);
  };

  private readonly onBlur = (): void => {
    this.keys.clear();
  };

  private readonly onPointer = (event: PointerEvent): void => {
    if (controlBus.blockMovement || !this.areaId) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hit = new THREE.Vector3();
    if (!this.raycaster.ray.intersectPlane(this.floorPlane, hit)) return;
    const game = worldToGame(hit.x, hit.z);
    const save = this.hooks.getState();
    const found = findClosestInteractable(this.areaId, game.x, game.y, 48, this.hidden(save));
    if (!found) return;
    if (Math.hypot(this.feetX - found.x, this.feetY - found.y) > 90) {
      this.hooks.onUi({ type: "notice", message: "Move closer." });
      return;
    }
    this.activate(found);
  };

  private readonly frame = (now: number): void => {
    if (this.destroyed) return;
    const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    const time = now / 1000;
    this.step(dt, time);
    this.renderer.render(this.scene, this.camera);
  };

  private step(dt: number, time: number): void {
    const save = this.hooks.getState();
    const keyboard = { x: 0, y: 0 };
    if (this.keys.has("ArrowLeft") || this.keys.has("KeyA")) keyboard.x -= 1;
    if (this.keys.has("ArrowRight") || this.keys.has("KeyD")) keyboard.x += 1;
    if (this.keys.has("ArrowUp") || this.keys.has("KeyW")) keyboard.y -= 1;
    if (this.keys.has("ArrowDown") || this.keys.has("KeyS")) keyboard.y += 1;
    const motion = controlBus.blockMovement ? { x: 0, y: 0 } : combineAxes(keyboard, { x: controlBus.x, y: controlBus.y });
    const moving = motion.x !== 0 || motion.y !== 0;
    if (this.areaId && moving) {
      const next = slide(this.areaId, this.feetX, this.feetY, motion.x * SPEED * dt, motion.y * SPEED * dt);
      this.feetX = next.x;
      this.feetY = next.y;
      this.playerYaw = faceYaw(this.playerYaw, motion.x, motion.y, dt);
    }
    const spot = gameToWorld(this.feetX, this.feetY);
    this.playerRig.group.position.set(spot.x, 0, spot.z);
    this.playerRig.group.rotation.y = this.playerYaw;
    posePerson(this.playerRig, time, moving);
    this.beacon.visible = save.tools.includes("freedom_beacon");
    this.beacon.position.y = 2.05 + Math.sin(time * 4) * 0.05;

    for (const actor of this.npcs) {
      const place = gameToWorld(actor.gameX, actor.gameY);
      actor.rig.group.rotation.y = faceYaw(actor.rig.group.rotation.y, spot.x - place.x, spot.z - place.z, dt);
      posePerson(actor.rig, time + actor.gameX, false);
    }
    for (const actor of this.citizens.values()) {
      const place = gameToWorld(actor.gameX, actor.gameY);
      actor.rig.group.rotation.y = faceYaw(actor.rig.group.rotation.y, spot.x - place.x, spot.z - place.z, dt);
      posePerson(actor.rig, time + actor.gameY, false);
    }

    for (const door of this.doors) {
      const open = requirementMet(save, door.requirement);
      setDoorOpen(door, open, dt);
      const keyed = door.requirement.type === "tool" && save.tools.includes("signal_key");
      door.lamp.scale.setScalar(keyed ? 1 + Math.sin(time * 6) * 0.25 : 1);
    }
    if (this.gateLeaves.length > 0) {
      const ready = this.gateReady(save);
      const pulse = ready ? 1 + Math.sin(time * 5) * 0.03 : 1;
      for (const leaf of this.gateLeaves) leaf.scale.x = pulse;
    }
    const guideSpot = guideTarget(save);
    this.guide.visible = Boolean(guideSpot);
    if (guideSpot) {
      const guideWorld = gameToWorld(guideSpot.x, guideSpot.y);
      const scale = 1 + Math.sin(time * 4) * 0.12;
      this.guide.position.set(guideWorld.x, 0.05, guideWorld.z);
      this.guide.scale.setScalar(scale);
    }

    for (let index = this.fades.length - 1; index >= 0; index -= 1) {
      const fade = this.fades[index];
      if (!fade) continue;
      fade.life -= dt;
      fade.group.position.x += dt * 1.1;
      const opacity = Math.max(0, fade.life / 1.1);
      fade.group.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
        const list = Array.isArray(material) ? material : material ? [material] : [];
        for (const entry of list) {
          entry.transparent = true;
          entry.opacity = opacity;
        }
      });
      if (fade.life <= 0) {
        fade.group.visible = false;
        this.fades.splice(index, 1);
      }
    }
    for (let index = this.sparks.length - 1; index >= 0; index -= 1) {
      const spark = this.sparks[index];
      if (!spark) continue;
      spark.life -= dt;
      spark.mesh.position.addScaledVector(spark.velocity, dt);
      spark.velocity.y -= dt * 2;
      if (spark.life <= 0) {
        spark.mesh.removeFromParent();
        spark.mesh.geometry.dispose();
        this.sparks.splice(index, 1);
      }
    }

    this.placeCamera(spot.x, spot.z, dt);
    this.publishPresence();
    if (pressed(this.keys, "KeyE") || pressed(this.keys, "Space") || consumeInteract()) this.activateClosest();
    this.syncAt += dt;
    if (this.areaId && this.syncAt > 3 && !controlBus.blockMovement) {
      this.syncAt = 0;
      if (Math.hypot(this.feetX - this.sentX, this.feetY - this.sentY) >= 2) {
        this.sentX = this.feetX;
        this.sentY = this.feetY;
        this.hooks.onIntent({ type: "sync_position", areaId: this.areaId, x: Math.round(this.feetX), y: Math.round(this.feetY) });
      }
    }
  }

  private placeCamera(x: number, z: number, dt: number): void {
    const back = 5.2;
    const desired = new THREE.Vector3(x - Math.sin(this.playerYaw) * back, 2.8, z - Math.cos(this.playerYaw) * back);
    const origin = new THREE.Vector3(x, 1.35, z);
    const toward = desired.clone().sub(origin);
    const distance = toward.length();
    if (distance > 0.01 && this.colliders.length > 0) {
      this.raycaster.set(origin, toward.normalize());
      this.raycaster.far = distance;
      const hit = this.raycaster.intersectObjects(this.colliders, false)[0];
      if (hit) desired.copy(origin).add(toward.multiplyScalar(Math.max(0.7, hit.distance - 0.3)));
      this.raycaster.far = Infinity;
    }
    if (!this.cameraReady) {
      this.camera.position.copy(desired);
      this.cameraReady = true;
    } else {
      this.camera.position.lerp(desired, 1 - Math.exp(-dt * 8));
    }
    if (this.shake > 0) {
      this.camera.position.x += (Math.random() - 0.5) * this.shake;
      this.camera.position.y += (Math.random() - 0.5) * this.shake;
      this.shake = Math.max(0, this.shake - dt * 0.7);
    }
    this.camera.lookAt(x, 1.15, z);
  }

  private buildRoom(save: PrisonBreakSave): void {
    this.disposeRoom();
    this.areaId = save.areaId;
    this.feetX = save.x;
    this.feetY = save.y;
    this.sentX = save.x;
    this.sentY = save.y;
    this.lastPrompt = "";
    this.citizens.clear();
    this.npcs.length = 0;
    this.doors.length = 0;
    this.colliders.length = 0;
    this.gateLeaves = [];
    this.marks.clear();
    this.book = undefined;
    this.cache = undefined;
    this.rescued.clear();
    this.departed = false;
    this.cameraReady = false;
    const theme = AREA_THEME[save.areaId];
    this.scene.background = new THREE.Color(theme.sky);
    this.scene.fog = new THREE.Fog(theme.fog, 7, 22);
    addFloorAndWalls(save.areaId, this.room, this.colliders);
    addFurniture(save.areaId, this.room);

    const hidden = this.hidden(save);
    for (const item of interactablesFor(save.areaId)) {
      if (hidden.hideYardCache && item.kind === "pickup") continue;
      if (hidden.hideBook && item.kind === "book") continue;
      if (item.citizenId && hidden.hideCitizens?.includes(item.citizenId)) continue;
      if (item.markId && hidden.hideMarks?.includes(item.markId)) continue;
      this.addInteractable(item, save);
    }
    for (const link of DOOR_LINKS) {
      if (link.from !== save.areaId) continue;
      this.doors.push(addDoor(link, requirementMet(save, link.requirement), this.room));
    }
    const place = gameToWorld(this.feetX, this.feetY);
    this.playerRig.group.position.set(place.x, 0, place.z);
    this.hooks.onProximity("");
  }

  private addInteractable(item: Interactable, save: PrisonBreakSave): void {
    if (item.kind === "door") return;
    if (item.kind === "npc" && item.npcId) {
      const rig = makePerson(LOOKS[item.npcId]);
      this.placeActor(rig, item.x, item.y, item.label);
      this.npcs.push({ rig, gameX: item.x, gameY: item.y });
      return;
    }
    if (item.kind === "citizen" && item.citizenId) {
      const rig = makePerson(LOOKS[item.citizenId], true);
      this.placeActor(rig, item.x, item.y, item.label);
      this.citizens.set(item.citizenId, { rig, gameX: item.x, gameY: item.y });
      return;
    }
    if (item.kind === "terminal") {
      const group = addTerminal(this.room, item.x, item.y, item.puzzleId === "core-sequence" ? 0x3ee0c5 : 0x7aa2ff);
      group.add(makeLabel(item.label));
      return;
    }
    if (item.kind === "book") {
      this.book = addBook(this.room, item.x, item.y);
      this.book.add(makeLabel(item.label));
      return;
    }
    if (item.kind === "safe") {
      const group = addSafe(this.room, item.x, item.y);
      group.add(makeLabel(item.label));
      return;
    }
    if (item.kind === "pickup") {
      this.cache = addCrate(this.room, item.x, item.y);
      this.cache.add(makeLabel(item.label));
      return;
    }
    if (item.kind === "craft") {
      const group = addBench(this.room, item.x, item.y);
      group.add(makeLabel(item.label));
      return;
    }
    if (item.kind === "simulator") {
      const group = addTerminal(this.room, item.x, item.y, 0xf5c16c);
      group.add(makeLabel("Journey simulator"));
      return;
    }
    if (item.kind === "mark" && item.markId) {
      const ring = addMark(this.room, item.x, item.y);
      if (save.tools.includes("freedom_beacon")) ring.scale.setScalar(1.2);
      this.marks.set(item.markId, ring);
      return;
    }
    if (item.kind === "gate") {
      const gate = addGate(this.room, item.x, item.y, this.gateReady(save) || save.flags.gateOpen);
      gate.group.add(makeLabel(item.label));
      this.gateLeaves = gate.leaves;
    }
  }

  private placeActor(rig: PersonRig, x: number, y: number, label: string): void {
    const spot = gameToWorld(x, y);
    rig.group.position.set(spot.x, 0, spot.z);
    rig.group.add(makeLabel(label));
    this.room.add(rig.group);
  }

  private paint(save: PrisonBreakSave): void {
    if (save.flags.bookFound && this.book) this.book.visible = false;
    if (save.flags.yardCache && this.cache) this.cache.visible = false;
    for (const [id, mark] of this.marks) {
      if ((save.marks as readonly string[]).includes(id)) mark.visible = false;
    }
    const ready = this.gateReady(save) || save.flags.gateOpen;
    for (const leaf of this.gateLeaves) {
      const material = leaf.material as THREE.MeshStandardMaterial;
      material.color.setHex(ready ? 0xc6a15a : 0x7a3144);
      material.emissive.setHex(ready ? 0x5a3e12 : 0x3a1020);
    }
    for (const citizenId of ["lina", "omar", "sable"] as const) {
      const free = citizenId === "lina" ? save.flags.rescuedLina : citizenId === "omar" ? save.flags.rescuedOmar : save.flags.rescuedSable;
      const actor = this.citizens.get(citizenId);
      if (!actor || !free || this.rescued.has(citizenId)) continue;
      this.rescued.add(citizenId);
      if (actor.rig.chains) actor.rig.chains.visible = false;
      this.shake = 0.12;
      this.burst(actor.rig.group.position);
      this.fades.push({ group: actor.rig.group, life: 1.1 });
    }
    if (save.flags.gateOpen && !this.departed) {
      this.departed = true;
      this.playDeparture(save);
    }
  }

  private burst(origin: THREE.Vector3): void {
    const cheer = makeLabel("Free");
    cheer.position.copy(origin);
    cheer.position.y = 2.2;
    this.room.add(cheer);
    this.fades.push({ group: cheer, life: 0.9 });
    for (let index = 0; index < 8; index += 1) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.05, 8, 8),
        standardMaterial(index % 2 === 0 ? 0xf5c16c : 0x3ee0c5, { emissive: index % 2 === 0 ? 0xf5c16c : 0x3ee0c5 }),
      );
      mesh.position.copy(origin);
      mesh.position.y = 1.2;
      const angle = (index / 8) * Math.PI * 2;
      this.room.add(mesh);
      this.sparks.push({
        mesh,
        life: 0.7,
        velocity: new THREE.Vector3(Math.cos(angle) * 1.6, 1.4, Math.sin(angle) * 1.6),
      });
    }
  }

  private playDeparture(save: PrisonBreakSave): void {
    const cast: Array<NpcId | CitizenId> = [];
    if (save.flags.rescuedLina) cast.push("lina");
    if (save.flags.rescuedOmar) cast.push("omar");
    if (save.flags.rescuedSable) cast.push("sable");
    if (cast.length === 0) cast.push("lina", "omar");
    cast.forEach((id, index) => {
      const rig = makePerson(LOOKS[id]);
      const start = gameToWorld(240 + index * 50, 360);
      rig.group.position.set(start.x, 0, start.z);
      this.room.add(rig.group);
      this.fades.push({ group: rig.group, life: 2.4 });
    });
  }

  private publishPresence(): void {
    if (!this.areaId) return;
    const x = Math.round(this.feetX);
    const y = Math.round(this.feetY);
    this.hooks.onPosition(x, y);
    const save = this.hooks.getState();
    const hit = findClosestInteractable(this.areaId, this.feetX, this.feetY, 72, this.hidden(save));
    const label = hit ? (hit.kind === "door" && !requirementMet(save, hit.requirement) ? `${hit.label} (locked)` : hit.label) : "";
    if (label !== this.lastPrompt) {
      this.lastPrompt = label;
      this.hooks.onProximity(label);
    }
  }

  private activateClosest(): void {
    if (controlBus.blockMovement || !this.areaId) return;
    const save = this.hooks.getState();
    const hit = findClosestInteractable(this.areaId, this.feetX, this.feetY, 72, this.hidden(save));
    if (!hit) {
      this.hooks.onUi({ type: "notice", message: "Nothing close enough to use." });
      return;
    }
    this.activate(hit);
  }

  private activate(item: Interactable): void {
    if (controlBus.blockMovement) return;
    const save = this.hooks.getState();
    if (item.kind === "door" && item.to) {
      if (!requirementMet(save, item.requirement)) {
        this.hooks.onUi({ type: "notice", message: requirementHint(item.requirement) });
        return;
      }
      this.hooks.onIntent({ type: "travel", to: item.to });
      return;
    }
    if (item.kind === "npc" && item.npcId) {
      this.hooks.onUi({ type: "dialogue", npcId: item.npcId });
      return;
    }
    if (item.kind === "terminal" && item.puzzleId) {
      this.hooks.onUi({ type: "puzzle", puzzleId: item.puzzleId });
      return;
    }
    if (item.kind === "craft") {
      this.hooks.onUi({ type: "craft" });
      return;
    }
    if (item.kind === "gate") {
      this.hooks.onUi({ type: "gate" });
      return;
    }
    if (item.kind === "pickup" && item.pickupId) {
      this.hooks.onIntent({ type: "collect", pickupId: item.pickupId });
      return;
    }
    if (item.kind === "book") {
      this.hooks.onUi({ type: "book" });
      return;
    }
    if (item.kind === "safe") {
      this.hooks.onUi({ type: "safe" });
      return;
    }
    if (item.kind === "citizen" && item.citizenId) {
      this.hooks.onUi({ type: "rescue", citizenId: item.citizenId });
      return;
    }
    if (item.kind === "simulator") {
      this.hooks.onUi({ type: "simulator" });
      return;
    }
    if (item.kind === "mark" && item.markId) this.hooks.onUi({ type: "mark", markId: item.markId });
  }

  private hidden(save: PrisonBreakSave): { hideYardCache?: boolean; hideBook?: boolean; hideCitizens?: CitizenId[]; hideMarks?: MarkId[] } {
    const hideCitizens: CitizenId[] = [];
    if (save.flags.rescuedLina) hideCitizens.push("lina");
    if (save.flags.rescuedOmar) hideCitizens.push("omar");
    if (save.flags.rescuedSable) hideCitizens.push("sable");
    return { hideYardCache: save.flags.yardCache, hideBook: save.flags.bookFound, hideCitizens, hideMarks: save.marks };
  }

  private gateReady(save: PrisonBreakSave): boolean {
    return save.tools.includes("signal_key") && save.tools.includes("gate_cipher") && rescueCount(save) >= 2;
  }

  private disposeRoom(): void {
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    this.room.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) geometries.add(mesh.geometry);
      const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
      const list = Array.isArray(material) ? material : material ? [material] : [];
      for (const entry of list) materials.add(entry);
    });
    for (const geometry of geometries) geometry.dispose();
    for (const material of materials) {
      const mapped = material as THREE.MeshStandardMaterial;
      mapped.map?.dispose();
      material.dispose();
    }
    this.room.clear();
    this.fades.length = 0;
    this.sparks.length = 0;
  }
}

function slide(areaId: AreaId, x: number, y: number, dx: number, dy: number): { x: number; y: number } {
  let nextX = x + dx;
  let nextY = y + dy;
  if (positionBlocked(areaId, nextX, y)) nextX = x;
  if (positionBlocked(areaId, nextX, nextY)) nextY = y;
  return { x: nextX, y: nextY };
}

const edge = new Set<string>();

function pressed(keys: Set<string>, code: string): boolean {
  const down = keys.has(code);
  const was = edge.has(code);
  if (down) edge.add(code);
  else edge.delete(code);
  return down && !was;
}

function isTyping(event: KeyboardEvent): boolean {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return false;
  return target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable;
}
