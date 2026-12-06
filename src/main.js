import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import './style.css';
import { INITIAL_ORBS, UPGRADES } from './game/constants.js';
import { sound } from './game/audio.js';
import { createCosmicEnvMap, HOTBAR_BLOCKS } from './game/voxels.js';
import { buildWorld } from './game/world.js';
import { createPlayer, createOrbManager, createWispManager } from './game/entities.js';
import { createAnimalManager } from './game/animals.js';
import { createUI } from './game/ui.js';

const canvas = document.getElementById('game-canvas');
const labelsLayer = document.getElementById('labels-layer');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x04060d);
scene.fog = new THREE.FogExp2(0x04060d, 0.0065);

const cosmicEnvMap = createCosmicEnvMap(renderer);
scene.environment = cosmicEnvMap;

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 300);

// RTX Post-Processing Composer
const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.42,
  0.36,
  0.78
);
const outputPass = new OutputPass();
composer.addPass(renderPass);
composer.addPass(bloomPass);
composer.addPass(outputPass);

// World, Player, Animals, Orbs, Wisps
const world = buildWorld(scene);
const player = createPlayer(scene);
const animals = createAnimalManager(scene, world.islands);
const wisps = createWispManager(scene);

const gameState = {
  started: false,
  rtxEnabled: true,
  creativeFly: false,
  firstPerson: false,
  skyThemeIdx: 0,
  selectedHotbar: 0,
  score: 0,
  sparks: 0,
  combo: 1,
  comboTimer: 0,
  playerLinks: 0,
  wispsBanished: 0,
  animalsPetted: 0,
  chestsOpened: 0,
  blocksBuilt: 0,
  blocksBroken: 0,
  victoryShown: false,
  viewMode: 'island',
  activeCategory: 'All',
  searchQuery: '',
  selectedOrbId: null,
  connectMode: false,
  connectSourceId: null,
  upgrades: new Set()
};

const camState = {
  yaw: 0.35,
  pitch: 0.42,
  distance: 14.5,
  target: new THREE.Vector3(0, 1.5, 0),
  dragging: false,
  lastX: 0,
  lastY: 0
};

let orbManager;
let launchCooldown = 0;
let toastOverrideTimer = 0;
let toastOverrideMsg = '';
let currentVoxelTarget = null;
const hoverMouse = new THREE.Vector2(0, 0);

function showTempBanner(msg, seconds = 2.4) {
  toastOverrideMsg = msg;
  toastOverrideTimer = seconds;
}

function selectHotbarSlot(idx) {
  gameState.selectedHotbar = Math.max(0, Math.min(HOTBAR_BLOCKS.length - 1, idx));
  ui.renderHotbar(gameState.selectedHotbar);
}

function toggleCreativeFly() {
  gameState.creativeFly = !gameState.creativeFly;
  ui.el.btnFly.classList.toggle('active', gameState.creativeFly);
  showTempBanner(gameState.creativeFly ? 'Creative Free-Fly ON (Unlimited Flight!)' : 'Creative Free-Fly OFF', 2.0);
  return gameState.creativeFly;
}

function toggleFirstPerson() {
  gameState.firstPerson = !gameState.firstPerson;
  player.group.visible = !gameState.firstPerson;
  ui.el.btnFp.classList.toggle('active', gameState.firstPerson);
  ui.el.crosshair.classList.toggle('hidden', !gameState.firstPerson);
  if (!gameState.firstPerson && document.pointerLockElement === canvas) {
    document.exitPointerLock();
  }
  return gameState.firstPerson;
}

function placeSelectedBlock(atPos = null) {
  if (!gameState.started) return;
  const blockDef = HOTBAR_BLOCKS[gameState.selectedHotbar];
  let tx;
  let ty;
  let tz;

  if (atPos) {
    tx = atPos.x;
    ty = atPos.y;
    tz = atPos.z;
  } else if (currentVoxelTarget) {
    tx = currentVoxelTarget.placePos.x;
    ty = currentVoxelTarget.placePos.y;
    tz = currentVoxelTarget.placePos.z;
  } else {
    // Mid-air sky building right in front of player!
    const p = player.group.position;
    const lookYaw = gameState.firstPerson ? camState.yaw : player.state.facingYaw;
    const dirX = gameState.firstPerson ? -Math.sin(lookYaw) : Math.sin(lookYaw);
    const dirZ = gameState.firstPerson ? -Math.cos(lookYaw) : Math.cos(lookYaw);
    tx = Math.round(p.x + dirX * 1.4);
    ty = Math.floor(p.y - 0.2);
    tz = Math.round(p.z + dirZ * 1.4);
  }

  // Prevent burying the player's head inside a placed block
  const p = player.group.position;
  if (
    Math.abs(tx - p.x) < 0.55 &&
    Math.abs(tz - p.z) < 0.55 &&
    ty >= Math.floor(p.y + 0.1) &&
    ty <= Math.floor(p.y + 1.6)
  ) {
    return;
  }

  if (world.placeBlock(tx, ty, tz, blockDef.type)) {
    gameState.blocksBuilt += 1;
    sound.playBlockPlace();
    if (blockDef.type === 'tnt') {
      showTempBanner('TNT Lit! Stand back!', 2.2);
    }
  }
}

function breakTargetedBlock(fallbackFront = false) {
  if (!gameState.started) return;
  let bx;
  let by;
  let bz;

  if (currentVoxelTarget) {
    bx = currentVoxelTarget.block.x;
    by = currentVoxelTarget.block.y;
    bz = currentVoxelTarget.block.z;
  } else if (fallbackFront) {
    const p = player.group.position;
    const yaw = player.state.facingYaw;
    bx = Math.round(p.x + Math.sin(yaw) * 1.2);
    by = Math.floor(p.y + 0.3);
    bz = Math.round(p.z + Math.cos(yaw) * 1.2);
  } else {
    return;
  }

  const broken = world.breakBlock(bx, by, bz);
  if (broken) {
    gameState.blocksBroken += 1;
    gameState.sparks += 10;
    gameState.score += 10;
    sound.playBreak();
  }
}

const ui = createUI({
  onStartGame: () => {
    gameState.started = true;
    sound.startAmbient();
  },
  onToggleRtx: () => {
    gameState.rtxEnabled = !gameState.rtxEnabled;
    scene.environment = gameState.rtxEnabled ? cosmicEnvMap : null;
    renderer.shadowMap.enabled = gameState.rtxEnabled;
    return gameState.rtxEnabled;
  },
  onToggleFly: toggleCreativeFly,
  onToggleFirstPerson: toggleFirstPerson,
  onCycleSky: () => {
    gameState.skyThemeIdx = (gameState.skyThemeIdx + 1) % 3;
    const name = world.applySkyTheme(gameState.skyThemeIdx);
    showTempBanner(`Sky: ${name}`, 1.8);
    return name;
  },
  onSpawnPet: () => {
    const types = ['fox', 'sheep', 'bee', 'wolf'];
    const t = types[Math.floor(Math.random() * types.length)];
    const p = player.group.position;
    const pet = animals.spawnAnimalAt(t, new THREE.Vector3(p.x + 1.5, p.y, p.z + 1.5));
    sound.playPet();
    showTempBanner(`Spawned ${pet.name}!`, 2.0);
  },
  onSelectHotbar: selectHotbarSlot,
  onResetWorld: () => {
    world.resetWorld();
    showTempBanner('World terrain reset to default!', 2.2);
  },
  onChangeView: (view) => {
    gameState.viewMode = view;
    ui.setActiveView(view);
    if (gameState.firstPerson && view !== 'room') {
      toggleFirstPerson();
    }
    if (view === 'room') {
      camState.distance = 6.2;
      camState.pitch = 0.28;
    } else if (view === 'island') {
      camState.distance = 14.5;
      camState.pitch = 0.45;
    } else {
      camState.distance = 44;
      camState.pitch = 0.72;
    }
  },
  onSelectCategory: (cat) => {
    gameState.activeCategory = cat;
    ui.renderCategoryBar(orbManager.orbs, gameState.activeCategory);
  },
  onSearch: (q) => {
    gameState.searchQuery = q;
  },
  onToggleConnect: () => {
    gameState.connectMode = !gameState.connectMode;
    gameState.connectSourceId = null;
    ui.updateHUD(gameState, orbManager.orbs, player.state.aether);
  },
  onToggleAudio: () => sound.toggleMute(),
  onCreateOrb: ({ title, category, excerpt }) => {
    const newOrb = orbManager.spawnOrb({
      id: `orb-custom-${Date.now()}`,
      title,
      category,
      excerpt,
      orbitRadius: 15 + Math.random() * 14,
      angle: Math.random() * Math.PI * 2,
      height: 2.5 + Math.random() * 6.0,
      speed: 0.13,
      links: []
    });
    gameState.selectedOrbId = newOrb.id;
    ui.renderCategoryBar(orbManager.orbs, gameState.activeCategory);
    ui.renderQuests(gameState, orbManager.orbs);
    ui.renderInspector(newOrb, orbManager.orbs);
    ui.openPanel('inspector');
  },
  onFocusOrbById: (id) => {
    const target = orbManager.orbs.find((o) => o.id === id);
    if (!target) return;
    gameState.selectedOrbId = target.id;
    ui.renderInspector(target, orbManager.orbs);
    gameState.viewMode = 'mindmap';
    ui.setActiveView('mindmap');
    camState.distance = 26;
  },
  onStartConnectFrom: (orb) => {
    gameState.connectMode = true;
    gameState.connectSourceId = orb.id;
    ui.updateHUD(gameState, orbManager.orbs, player.state.aether);
  },
  onBuyUpgrade: (upgradeId) => {
    const upg = UPGRADES.find((u) => u.id === upgradeId);
    if (!upg || gameState.upgrades.has(upgradeId) || gameState.sparks < upg.cost) return;
    gameState.sparks -= upg.cost;
    gameState.upgrades.add(upgradeId);
    if (upgradeId === 'aurora-beacon') {
      world.auroraGroup.visible = true;
    }
    sound.playConnect();
    ui.renderUpgrades(gameState);
    ui.updateHUD(gameState, orbManager.orbs, player.state.aether);
  }
});

function handleSelectOrb(orb) {
  if (gameState.connectMode) {
    if (!orb.collected) {
      showTempBanner('Collect both orbs before linking them!', 2.2);
      return;
    }
    if (!gameState.connectSourceId) {
      gameState.connectSourceId = orb.id;
    } else if (gameState.connectSourceId !== orb.id) {
      const added = orbManager.addLink(gameState.connectSourceId, orb.id);
      if (added) {
        gameState.playerLinks += 1;
        addScore(180);
        sound.playConnect();
      }
      gameState.connectMode = false;
      gameState.connectSourceId = null;
      ui.renderQuests(gameState, orbManager.orbs);
      ui.renderUpgrades(gameState);
    }
  }
  gameState.selectedOrbId = orb.id;
  ui.renderInspector(orb, orbManager.orbs);
  ui.openPanel('inspector');
  ui.updateHUD(gameState, orbManager.orbs, player.state.aether);
}

orbManager = createOrbManager(scene, INITIAL_ORBS, labelsLayer, handleSelectOrb);

function addScore(basePoints) {
  const auroraMul = gameState.upgrades.has('aurora-beacon') ? 1.25 : 1;
  const gained = Math.round(basePoints * gameState.combo * auroraMul);
  gameState.score += gained;
  gameState.sparks += gained;
  gameState.combo = Math.min(8, gameState.combo + 1);
  gameState.comboTimer = 7.5;
}

function collectOrb(orb) {
  if (!orbManager.markCollected(orb)) return;
  sound.playCollect(gameState.combo);
  addScore(150);
  gameState.selectedOrbId = orb.id;
  ui.renderCategoryBar(orbManager.orbs, gameState.activeCategory);
  ui.renderQuests(gameState, orbManager.orbs);
  ui.renderInspector(orb, orbManager.orbs);
  ui.renderUpgrades(gameState);
  ui.updateHUD(gameState, orbManager.orbs, player.state.aether);

  if (!gameState.victoryShown && orbManager.orbs.every((o) => o.collected)) {
    gameState.victoryShown = true;
    world.auroraGroup.visible = true;
    sound.playVictory();
    ui.showVictory(gameState.score);
  }
}

// Initial UI setup
ui.renderHotbar(gameState.selectedHotbar);
ui.renderCategoryBar(orbManager.orbs, gameState.activeCategory);
ui.renderQuests(gameState, orbManager.orbs);
ui.renderInspector(null, orbManager.orbs);
ui.renderUpgrades(gameState);
ui.updateHUD(gameState, orbManager.orbs, player.state.aether);

// Input Handling
const keys = {};
window.addEventListener('keydown', (e) => {
  if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
    return;
  }
  keys[e.code] = true;

  if (!gameState.started) return;

  if (e.code.startsWith('Digit')) {
    const num = Number(e.code.replace('Digit', ''));
    if (num >= 1 && num <= 9) selectHotbarSlot(num - 1);
  }

  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
    const fired = player.triggerPulse(gameState.upgrades.has('pulse-nova'));
    if (fired) sound.playPulse();
  }

  if (e.code === 'KeyB') placeSelectedBlock();
  if (e.code === 'KeyX') breakTargetedBlock(true);
  if (e.code === 'KeyC') toggleCreativeFly();
  if (e.code === 'KeyV') toggleFirstPerson();
  if (e.code === 'KeyF') handleInteractKey();
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

function handleInteractKey() {
  const pPos = player.group.position;

  for (const item of world.interactables) {
    if (pPos.distanceTo(item.pos) > item.radius) continue;

    if (item.type === 'terminal') {
      ui.openPanel('upgrades');
      return;
    }
    if (item.type === 'turntable') {
      const trackName = sound.cycleMusicTrack();
      sound.playPet();
      showTempBanner(`Vinyl Turntable: ${trackName}`, 2.6);
      return;
    }
    if (item.type === 'well' && (!item.cooldown || item.cooldown <= 0)) {
      item.cooldown = 15;
      player.state.aether = player.state.maxAether;
      player.state.freeGlideTimer = 15;
      sound.playConnect();
      showTempBanner('Aether Well blessed you: 15s Infinite Glide!', 3.2);
      return;
    }
    if (item.type === 'telescope' && (!item.cooldown || item.cooldown <= 0)) {
      item.cooldown = 18;
      orbManager.triggerRadar(20);
      sound.playConnect();
      showTempBanner('Sky Telescope Active: Beacon Beams reveal all uncollected orbs (20s)!', 3.5);
      return;
    }
    if (item.type === 'altar' && (!item.cooldown || item.cooldown <= 0)) {
      item.cooldown = 18;
      const count = wisps.banishAll();
      gameState.wispsBanished += count;
      if (count > 0) addScore(150 * count);
      sound.playPulse();
      ui.renderQuests(gameState, orbManager.orbs);
      ui.renderUpgrades(gameState);
      showTempBanner(`Beacon Altar banished ${count} Void Wisps across the sky!`, 3.0);
      return;
    }
    if (item.type === 'chest' && !item.opened) {
      item.opened = true;
      item.lid.rotation.x = -Math.PI * 0.45;
      item.lid.position.z -= 0.18;
      gameState.chestsOpened += 1;
      addScore(250);
      sound.playChest();
      ui.renderQuests(gameState, orbManager.orbs);
      ui.renderUpgrades(gameState);
      showTempBanner('Treasure Chest opened! +250 Sparks!', 2.8);
      return;
    }
  }

  const nearAnimal = animals.animals.find((a) => a.group.position.distanceTo(pPos) <= 2.3);
  if (nearAnimal) {
    if (animals.petAnimal(nearAnimal)) {
      gameState.animalsPetted += 1;
      gameState.sparks += 50;
      gameState.score += 50;
      sound.playPet();
      ui.renderQuests(gameState, orbManager.orbs);
      ui.renderUpgrades(gameState);
      showTempBanner(`Petted ${nearAnimal.name}! +50 Sparks`, 2.2);
    }
    return;
  }

  const collectRadius = gameState.upgrades.has('magnet-tether') ? 4.4 : 2.6;
  const nearOrb = orbManager.orbs.find((o) => !o.collected && o.worldPos.distanceTo(pPos) <= collectRadius + 1.2);
  if (nearOrb) {
    collectOrb(nearOrb);
  }
}

// Mouse camera orbit, Pointer Lock (1st person), & Click to Break / Right-Click to Build
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDownPos = { x: 0, y: 0 };
let pointerButton = 0;

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

canvas.addEventListener('pointerdown', (e) => {
  if (gameState.firstPerson && document.pointerLockElement !== canvas && gameState.started) {
    canvas.requestPointerLock?.();
  }
  camState.dragging = true;
  pointerButton = e.button;
  camState.lastX = e.clientX;
  camState.lastY = e.clientY;
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

window.addEventListener('pointermove', (e) => {
  hoverMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  hoverMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

  if (gameState.firstPerson && document.pointerLockElement === canvas) {
    camState.yaw -= e.movementX * 0.0028;
    camState.pitch = THREE.MathUtils.clamp(camState.pitch - e.movementY * 0.0028, -1.35, 1.35);
    return;
  }

  if (!camState.dragging) return;
  const dx = e.clientX - camState.lastX;
  const dy = e.clientY - camState.lastY;
  camState.lastX = e.clientX;
  camState.lastY = e.clientY;
  camState.yaw -= dx * 0.0055;
  const maxPitch = gameState.firstPerson ? 1.35 : 1.32;
  const minPitch = gameState.firstPerson ? -1.35 : -0.25;
  camState.pitch = THREE.MathUtils.clamp(camState.pitch + (gameState.firstPerson ? -dy : dy) * 0.005, minPitch, maxPitch);
});

window.addEventListener('pointerup', (e) => {
  if (!camState.dragging) return;
  camState.dragging = false;
  const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (moved < 5 && gameState.started) {
    if (pointerButton === 2) {
      placeSelectedBlock();
      return;
    }

    // Check orb click first
    pointer.set(gameState.firstPerson ? 0 : hoverMouse.x, gameState.firstPerson ? 0 : hoverMouse.y);
    raycaster.setFromCamera(pointer, camera);
    const cores = orbManager.orbs.map((o) => o.core);
    const hits = raycaster.intersectObjects(cores);
    if (hits.length > 0 && hits[0].distance < 25) {
      const hitOrb = orbManager.orbs.find((o) => o.core === hits[0].object);
      if (hitOrb) {
        handleSelectOrb(hitOrb);
        return;
      }
    }

    // Otherwise break highlighted block!
    breakTargetedBlock(false);
  }
});

canvas.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    if (gameState.firstPerson) {
      const delta = e.deltaY > 0 ? 1 : -1;
      selectHotbarSlot((gameState.selectedHotbar + delta + HOTBAR_BLOCKS.length) % HOTBAR_BLOCKS.length);
    } else {
      camState.distance = THREE.MathUtils.clamp(camState.distance + e.deltaY * 0.015, 4.5, 75);
    }
  },
  { passive: false }
);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});

// Main Animation & Game Loop
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  world.updateWorld(dt, elapsed, (expPos, destroyed) => {
    sound.playExplosion();
    gameState.blocksBroken += destroyed;
    const dist = player.group.position.distanceTo(expPos);
    if (dist < 5.5) {
      const push = player.group.position.clone().sub(expPos).normalize();
      player.state.velocity.addScaledVector(push, 10);
      player.state.velocity.y += 7;
    }
  });
  animals.update(dt, elapsed);

  if (launchCooldown > 0) launchCooldown = Math.max(0, launchCooldown - dt);
  if (toastOverrideTimer > 0) toastOverrideTimer = Math.max(0, toastOverrideTimer - dt);

  if (gameState.started) {
    const pUpdate = player.update(
      dt,
      elapsed,
      keys,
      camState.yaw,
      world.getGroundHeight,
      gameState.upgrades,
      gameState.creativeFly,
      world.isSolidAt
    );
    if (pUpdate.justJumped) sound.playJump();

    // Launch Pads
    if (launchCooldown <= 0) {
      for (const lp of world.launchPads) {
        if (pUpdate.position.distanceTo(lp.pos) < 1.35) {
          player.state.velocity.y = lp.boostY;
          player.state.grounded = false;
          launchCooldown = 0.7;
          sound.playLaunch();
          showTempBanner('Sky Launch Pad Boost!', 1.5);
          break;
        }
      }
    }

    // Auto-collect nearby orbs
    const magnetRange = gameState.upgrades.has('magnet-tether') ? 4.4 : 2.3;
    let promptText = null;
    for (const orb of orbManager.orbs) {
      if (orb.collected) continue;
      const dist = orb.worldPos.distanceTo(pUpdate.position);
      if (dist <= magnetRange) {
        collectOrb(orb);
        break;
      } else if (dist <= magnetRange + 2.2) {
        promptText = `Fly closer or press F to tether "${orb.title}"`;
      }
    }

    if (!promptText && gameState.connectMode) {
      promptText = gameState.connectSourceId
        ? 'Connect Mode: Click a second synced orb to link!'
        : 'Connect Mode: Click a synced orb to start linking!';
    }

    if (!promptText) {
      for (const item of world.interactables) {
        if (item.type === 'chest' && item.opened) continue;
        if (pUpdate.position.distanceTo(item.pos) <= item.radius) {
          promptText = item.cooldown > 0 ? `${item.type.toUpperCase()} recharging (${Math.ceil(item.cooldown)}s)` : item.label;
          break;
        }
      }
    }

    if (!promptText) {
      const nearAnimal = animals.animals.find((a) => a.group.position.distanceTo(pUpdate.position) <= 2.3);
      if (nearAnimal) {
        promptText = `Pet ${nearAnimal.name} — Press F (+50 Sparks)`;
      }
    }

    ui.showInteractPrompt(toastOverrideTimer > 0 ? toastOverrideMsg : promptText);

    // Update Void Wisps
    wisps.update(
      dt,
      elapsed,
      pUpdate.position,
      player.state,
      () => {
        gameState.wispsBanished += 1;
        addScore(150);
        sound.playCollect(gameState.combo);
        ui.renderQuests(gameState, orbManager.orbs);
        ui.renderUpgrades(gameState);
      },
      () => {
        gameState.combo = 1;
        gameState.comboTimer = 0;
        sound.playHurt();
      }
    );

    if (gameState.comboTimer > 0) {
      gameState.comboTimer -= dt;
      if (gameState.comboTimer <= 0) gameState.combo = 1;
    }
  } else {
    camState.yaw += dt * 0.14;
  }

  // Camera Positioning (1st-Person vs 3rd-Person Orbit)
  if (gameState.firstPerson && gameState.started) {
    const eyePos = player.group.position.clone().add(new THREE.Vector3(0, 1.62, 0));
    camera.position.copy(eyePos);
    const lookDir = new THREE.Vector3(
      -Math.sin(camState.yaw) * Math.cos(camState.pitch),
      Math.sin(camState.pitch),
      -Math.cos(camState.yaw) * Math.cos(camState.pitch)
    );
    camera.lookAt(eyePos.clone().add(lookDir));
  } else {
    const desiredTarget =
      gameState.viewMode === 'mindmap'
        ? new THREE.Vector3(0, 3.5, -10)
        : player.group.position.clone().add(new THREE.Vector3(0, 1.35, 0));

    camState.target.lerp(desiredTarget, Math.min(1, 8 * dt));
    const horizDist = camState.distance * Math.cos(camState.pitch);
    const vertDist = camState.distance * Math.sin(camState.pitch);
    camera.position.set(
      camState.target.x + Math.sin(camState.yaw) * horizDist,
      camState.target.y + vertDist,
      camState.target.z + Math.cos(camState.yaw) * horizDist
    );
    camera.lookAt(camState.target);
  }

  // Update Voxel Target Wireframe Highlight
  if (gameState.started) {
    pointer.set(gameState.firstPerson ? 0 : hoverMouse.x, gameState.firstPerson ? 0 : hoverMouse.y);
    raycaster.setFromCamera(pointer, camera);
    currentVoxelTarget = world.raycastVoxel(raycaster, gameState.firstPerson ? 12 : 28);
  }

  orbManager.update(
    dt,
    elapsed,
    camera,
    gameState.activeCategory,
    gameState.searchQuery,
    gameState.selectedOrbId,
    gameState.viewMode
  );

  ui.updateHUD(gameState, orbManager.orbs, player.state.aether);
  if (gameState.rtxEnabled) {
    composer.render();
  } else {
    renderer.render(scene, camera);
  }
}

animate();
