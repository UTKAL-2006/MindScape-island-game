import * as THREE from 'three';
import { createVoxelMaterials, SKY_THEMES } from './voxels.js';

const STORAGE_KEY = 'mindscape_openworld_voxels_v1';

export function buildWorld(scene) {
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const mats = createVoxelMaterials();

  // Dynamic Sky Lights
  const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0b1120, 0.85);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.45);
  keyLight.position.set(28, 46, 26);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 140;
  keyLight.shadow.camera.left = -56;
  keyLight.shadow.camera.right = 56;
  keyLight.shadow.camera.top = 56;
  keyLight.shadow.camera.bottom = -56;
  keyLight.shadow.bias = -0.0006;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.72);
  rimLight.position.set(-34, 22, -28);
  scene.add(rimLight);

  function applySkyTheme(themeIdx) {
    const t = SKY_THEMES[themeIdx % SKY_THEMES.length];
    scene.background = new THREE.Color(t.bg);
    scene.fog = new THREE.FogExp2(t.bg, t.fog);
    hemiLight.color.setHex(t.hemiSky);
    hemiLight.groundColor.setHex(t.hemiGround);
    keyLight.color.setHex(t.sunCol);
    keyLight.intensity = t.sunInt;
    return t.name;
  }

  // Cosmic Starfield
  const starCount = 2000;
  const starPos = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  const palette = [
    new THREE.Color(0xffffff),
    new THREE.Color(0x7dd3fc),
    new THREE.Color(0xa5b4fc),
    new THREE.Color(0xf0abfc),
    new THREE.Color(0x6ee7b7)
  ];

  for (let i = 0; i < starCount; i++) {
    const r = 65 + Math.random() * 145;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    const c = palette[i % palette.length];
    starColors[i * 3] = c.r;
    starColors[i * 3 + 1] = c.g;
    starColors[i * 3 + 2] = c.b;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  const starField = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ size: 0.48, vertexColors: true, transparent: true, opacity: 0.9 })
  );
  scene.add(starField);

  // =========================================================
  // OPEN-WORLD EDITABLE VOXEL GRID (Break & Build Anything!)
  // =========================================================
  // Block at integer (ix, iy, iz) occupies y in [iy, iy + 1], center (ix, iy + 0.5, iz)
  const voxelGrid = new Map();
  const blockTypes = [
    'grass',
    'dirt',
    'stone',
    'mossyCobble',
    'sandstone',
    'planks',
    'sakuraLeaves',
    'glowstone',
    'amethyst',
    'glass',
    'aetherBlock',
    'tnt'
  ];

  const keyOf = (x, y, z) => `${x},${y},${z}`;

  function setVoxelRaw(x, y, z, type) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    voxelGrid.set(keyOf(ix, iy, iz), { x: ix, y: iy, z: iz, type });
  }

  function removeVoxelRaw(x, y, z) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    return voxelGrid.delete(keyOf(ix, iy, iz));
  }

  function generateDefaultWorld() {
    voxelGrid.clear();

    function buildVoxelIsland(cx, topY, cz, radius, style = 'grass') {
      const rInt = Math.ceil(radius);
      for (let dx = -rInt; dx <= rInt; dx++) {
        for (let dz = -rInt; dz <= rInt; dz++) {
          const dist = Math.hypot(dx, dz);
          if (dist > radius + Math.sin(dx * 1.7 + dz * 2.3) * 0.35) continue;

          const wx = cx + dx;
          const wz = cz + dz;

          let topType = 'grass';
          if (style === 'crystal') topType = dist > radius * 0.55 ? 'stone' : 'mossyCobble';
          if (style === 'ruins') topType = dist > radius * 0.65 ? 'mossyCobble' : 'sandstone';
          setVoxelRaw(wx, topY - 1, wz, topType);

          const depth = Math.max(1, Math.round((radius - dist) * 0.78 + Math.abs(Math.sin(dx * 0.9 + dz)) * 1.1));
          for (let d = 1; d <= depth; d++) {
            const underType = d === 1 && style !== 'ruins' ? 'dirt' : 'stone';
            setVoxelRaw(wx, topY - 1 - d, wz, underType);
          }
        }
      }
    }

    // 8 Open-World Floating Islands
    buildVoxelIsland(0, 0, 0, 9.5, 'grass');        // 1. Central Sanctuary
    buildVoxelIsland(-24, 3, -10, 6.4, 'grass');    // 2. Sakura Grove
    buildVoxelIsland(24, 4, -8, 6.2, 'crystal');    // 3. Crystal Observatory
    buildVoxelIsland(0, 5, -28, 6.8, 'ruins');      // 4. Ancient Sky Ruins
    buildVoxelIsland(-28, 6, 20, 5.8, 'grass');     // 5. Emerald Mesa
    buildVoxelIsland(28, 7, 18, 5.5, 'crystal');    // 6. Amethyst Atoll
    buildVoxelIsland(-16, 8, -36, 5.5, 'ruins');    // 7. Sandstone Pyramid
    buildVoxelIsland(18, 9, -34, 5.4, 'grass');     // 8. Sky Lantern Garden

    // Voxel Glass & Oak Study Pavilion on Sanctuary Island (100% breakable/editable!)
    for (let x = -4; x <= 4; x++) {
      for (let z = -4; z <= 3; z++) {
        setVoxelRaw(x, -1, z, 'planks'); // solid wooden floor at top y=0
      }
    }
    // Walls & Glass windows (leaving front door open at x=-1..1, z=3)
    for (let y = 0; y <= 3; y++) {
      for (let x = -4; x <= 4; x++) {
        const isCorner = Math.abs(x) === 4;
        setVoxelRaw(x, y, -4, y === 3 || isCorner ? 'planks' : 'glass');
        if (Math.abs(x) > 1 || y === 3) {
          setVoxelRaw(x, y, 3, y === 3 || isCorner ? 'planks' : 'glass');
        }
      }
      for (let z = -3; z <= 2; z++) {
        setVoxelRaw(-4, y, z, y === 3 ? 'planks' : 'glass');
        setVoxelRaw(4, y, z, y === 3 ? 'planks' : 'glass');
      }
    }
    // Glass skylight roof
    for (let x = -3; x <= 3; x++) {
      for (let z = -3; z <= 2; z++) {
        setVoxelRaw(x, 4, z, (x === 0 && z === 0) ? 'glowstone' : 'glass');
      }
    }
    // Entry glowstone lanterns
    setVoxelRaw(-2, 0, 5, 'glowstone');
    setVoxelRaw(2, 0, 5, 'glowstone');

    // Stepping-stone skyblocks bridging the islands
    const steppingBlocks = [
      [-12, 1, -4], [-15, 2, -6],
      [12, 1, -3], [15, 2, -5],
      [-7, 2, -14], [-4, 3, -18],
      [7, 3, -16], [4, 4, -20],
      [-14, 3, 10], [-19, 4, 14],
      [14, 3, 9], [19, 5, 13]
    ];
    steppingBlocks.forEach(([bx, by, bz]) => {
      setVoxelRaw(bx, by - 1, bz, 'mossyCobble');
      setVoxelRaw(bx + 1, by - 1, bz, 'mossyCobble');
      setVoxelRaw(bx, by - 1, bz + 1, 'mossyCobble');
      setVoxelRaw(bx + 1, by - 1, bz + 1, 'glowstone');
    });

    // Sakura Trees on Islands 2 & 8
    function addSakuraTree(tx, ty, tz) {
      for (let h = 0; h < 4; h++) setVoxelRaw(tx, ty + h, tz, 'planks');
      for (let lx = -2; lx <= 2; lx++) {
        for (let lz = -2; lz <= 2; lz++) {
          for (let ly = 3; ly <= 5; ly++) {
            if (Math.abs(lx) + Math.abs(lz) + (ly === 5 ? 1 : 0) <= 3) {
              setVoxelRaw(tx + lx, ty + ly, tz + lz, 'sakuraLeaves');
            }
          }
        }
      }
      setVoxelRaw(tx + 1, ty + 2, tz, 'glowstone');
    }
    addSakuraTree(-27, 3, -13);
    addSakuraTree(-21, 3, -13);
    addSakuraTree(18, 9, -36);
    addSakuraTree(-28, 6, 22);

    // Crystal Spires on Islands 3 & 6
    function addCrystalSpire(cx, cy, cz, height) {
      for (let h = 0; h < height; h++) setVoxelRaw(cx, cy + h, cz, 'amethyst');
      setVoxelRaw(cx, cy + height, cz, 'glowstone');
    }
    addCrystalSpire(27, 4, -11, 4);
    addCrystalSpire(21, 4, -11, 3);
    addCrystalSpire(26, 4, -4, 3);
    addCrystalSpire(30, 7, 19, 4);
    addCrystalSpire(26, 7, 16, 3);

    // Sandstone Ruins Pillars & Pyramid on Islands 4 & 7
    [
      [-4, 5, -31], [4, 5, -31], [-4, 5, -24], [4, 5, -24]
    ].forEach(([px, py, pz]) => {
      for (let h = 0; h < 4; h++) setVoxelRaw(px, py + h, pz, 'sandstone');
      setVoxelRaw(px, py + 4, pz, 'glowstone');
    });
    for (let ax = -3; ax <= 3; ax++) setVoxelRaw(ax, 9, -31, 'sandstone');

    // Stepped Sandstone Pyramid on Island 7
    for (let layer = 0; layer < 4; layer++) {
      const span = 3 - layer;
      for (let px = -span; px <= span; px++) {
        for (let pz = -span; pz <= span; pz++) {
          setVoxelRaw(-16 + px, 8 + layer, -36 + pz, layer === 3 ? 'glowstone' : 'sandstone');
        }
      }
    }
  }

  function loadOrInitWorld() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 50) {
          voxelGrid.clear();
          parsed.forEach(([x, y, z, type]) => setVoxelRaw(x, y, z, type));
          return true;
        }
      }
    } catch {
      // ignore storage errors
    }
    generateDefaultWorld();
    return false;
  }

  function saveWorld() {
    try {
      const arr = [];
      for (const b of voxelGrid.values()) {
        arr.push([b.x, b.y, b.z, b.type]);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
      return true;
    } catch {
      return false;
    }
  }

  function resetWorld() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    generateDefaultWorld();
    rebuildBatches();
  }

  loadOrInitWorld();

  // Dynamic InstancedMesh Batching (rebuilt whenever blocks change)
  const batchGroup = new THREE.Group();
  worldGroup.add(batchGroup);
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const batchMeshes = [];
  const instanceLookup = new Map(); // mesh.uuid -> array of voxel objects

  const dummy = new THREE.Object3D();
  function rebuildBatches() {
    batchMeshes.forEach((m) => {
      batchGroup.remove(m);
      m.dispose();
    });
    batchMeshes.length = 0;
    instanceLookup.clear();

    const grouped = {};
    blockTypes.forEach((t) => {
      grouped[t] = [];
    });

    for (const block of voxelGrid.values()) {
      if (!grouped[block.type]) grouped[block.type] = [];
      grouped[block.type].push(block);
    }

    for (const [type, blocks] of Object.entries(grouped)) {
      if (blocks.length === 0) continue;
      const mat = mats[type] || mats.stone;
      const inst = new THREE.InstancedMesh(boxGeo, mat, blocks.length);
      inst.castShadow = type !== 'glass';
      inst.receiveShadow = true;
      blocks.forEach((b, idx) => {
        dummy.position.set(b.x, b.y + 0.5, b.z);
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      batchGroup.add(inst);
      batchMeshes.push(inst);
      instanceLookup.set(inst.uuid, blocks);
    }
  }
  rebuildBatches();

  // Target Wireframe Highlight Box
  const highlightBox = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.03, 1.03, 1.03)),
    new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 })
  );
  highlightBox.visible = false;
  worldGroup.add(highlightBox);

  // Debris particles + Active TNT fuses
  const debris = [];
  const activeTNTs = [];

  function spawnBlockDebris(x, y, z, colorHex = 0x38bdf8, count = 8) {
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.18, 0.18),
        new THREE.MeshBasicMaterial({ color: colorHex })
      );
      m.position.set(x + (Math.random() - 0.5) * 0.5, y + 0.5, z + (Math.random() - 0.5) * 0.5);
      worldGroup.add(m);
      debris.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 5.5,
        vy: 2.5 + Math.random() * 4.5,
        vz: (Math.random() - 0.5) * 5.5,
        life: 0.75
      });
    }
  }

  let saveTimeout = null;
  function scheduleSave() {
    if (saveTimeout) clearTimeout(saveTimeout);
    saveTimeout = setTimeout(saveWorld, 1200);
  }

  function breakBlock(ix, iy, iz) {
    const k = keyOf(ix, iy, iz);
    const block = voxelGrid.get(k);
    if (!block) return null;
    voxelGrid.delete(k);
    rebuildBatches();
    scheduleSave();
    const colorMap = {
      grass: 0x348c47,
      dirt: 0x6b472f,
      stone: 0x64748b,
      planks: 0xa9713d,
      glass: 0x7dd3fc,
      glowstone: 0xfacc15,
      amethyst: 0xa78bfa,
      sakuraLeaves: 0xf472b6,
      sandstone: 0xd6b37c,
      tnt: 0xef4444
    };
    spawnBlockDebris(ix, iy, iz, colorMap[block.type] || 0x94a3b8);
    return block;
  }

  function placeBlock(ix, iy, iz, type = 'aetherBlock') {
    const k = keyOf(ix, iy, iz);
    if (voxelGrid.has(k)) return false;
    setVoxelRaw(ix, iy, iz, type);
    rebuildBatches();
    scheduleSave();
    if (type === 'tnt') {
      igniteTNT(ix, iy, iz);
    }
    return true;
  }

  function igniteTNT(ix, iy, iz) {
    const fuseMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.04, 1.04, 1.04),
      new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.85 })
    );
    fuseMesh.position.set(ix, iy + 0.5, iz);
    worldGroup.add(fuseMesh);
    activeTNTs.push({ x: ix, y: iy, z: iz, timer: 2.2, mesh: fuseMesh });
  }

  function raycastVoxel(raycaster, maxDist = 24) {
    const hits = raycaster.intersectObjects(batchMeshes, false);
    if (hits.length === 0 || hits[0].distance > maxDist) {
      highlightBox.visible = false;
      return null;
    }
    const hit = hits[0];
    const blocks = instanceLookup.get(hit.object.uuid);
    if (!blocks || hit.instanceId === undefined) return null;
    const block = blocks[hit.instanceId];
    if (!block) return null;

    const normal = hit.face ? hit.face.normal : new THREE.Vector3(0, 1, 0);
    const placePos = {
      x: block.x + Math.round(normal.x),
      y: block.y + Math.round(normal.y),
      z: block.z + Math.round(normal.z)
    };

    highlightBox.position.set(block.x, block.y + 0.5, block.z);
    highlightBox.visible = true;

    return { block, placePos, distance: hit.distance };
  }

  // Reflective RTX Waterfalls & Pond
  const waterfalls = [];
  [
    [-6.2, -5.5, 6.2, 1.5],
    [6.2, -5.5, 6.2, 1.5]
  ].forEach(([wx, wy, wz, ww]) => {
    const wf = new THREE.Mesh(new THREE.BoxGeometry(ww, 11, 0.65), mats.water);
    wf.position.set(wx, wy, wz);
    worldGroup.add(wf);
    waterfalls.push(wf);
    const l = new THREE.PointLight(0x38bdf8, 1.8, 14);
    l.position.set(wx, -0.5, wz + 1);
    worldGroup.add(l);
  });

  const sakuraPond = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 3.4), mats.water);
  sakuraPond.position.set(-24, 3.05, -10);
  worldGroup.add(sakuraPond);

  // Outer Island RTX Point Lights
  [
    [-24, 6.5, -10, 0xf472b6, 2.2, 18],
    [24, 7.5, -8, 0xa78bfa, 2.4, 18],
    [0, 8.5, -28, 0xfbbf24, 2.2, 18],
    [-28, 9.5, 20, 0x34d399, 2.0, 18],
    [28, 10.5, 18, 0xa78bfa, 2.2, 18]
  ].forEach(([lx, ly, lz, col, inten, dist]) => {
    const pl = new THREE.PointLight(col, inten, dist);
    pl.position.set(lx, ly, lz);
    worldGroup.add(pl);
  });

  // =========================================================
  // SPECIAL INTERACTABLE WORLD PROPS & CHESTS
  // =========================================================
  const terminalCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.35, 0),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.4 })
  );
  terminalCore.position.set(-2.2, 1.35, 0.2);
  worldGroup.add(terminalCore);

  const turntableBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.14, 0.6),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
  );
  turntableBase.position.set(-1.0, 0.1, -2.5);
  const vinylDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.04, 18),
    new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.2, metalness: 0.5 })
  );
  vinylDisc.position.set(-1.0, 0.2, -2.5);
  worldGroup.add(turntableBase, vinylDisc);

  const wellCrystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.45, 0),
    new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 1.5 })
  );
  wellCrystal.position.set(-24, 4.1, -10);
  worldGroup.add(wellCrystal);

  const telescopeGroup = new THREE.Group();
  const triBase = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.45, 0.9, 6), mats.stone);
  triBase.position.y = 0.45;
  const scopeTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.2, 1.4, 8),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.2 })
  );
  scopeTube.position.set(0, 1.15, 0);
  scopeTube.rotation.x = Math.PI * 0.32;
  telescopeGroup.add(triBase, scopeTube);
  telescopeGroup.position.set(24, 4, -8);
  worldGroup.add(telescopeGroup);

  const altarMesh = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.52, 0),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 1.6 })
  );
  altarMesh.position.set(0, 6.2, -28);
  worldGroup.add(altarMesh);

  const interactables = [
    {
      id: 'terminal',
      type: 'terminal',
      label: 'Study Terminal — Press F for Upgrades & Mind Map',
      pos: new THREE.Vector3(-2.2, 1.1, 0.2),
      radius: 2.5
    },
    {
      id: 'turntable',
      type: 'turntable',
      label: 'Vinyl Turntable — Press F to Switch Piano Track',
      pos: new THREE.Vector3(-1.0, 0.4, -2.5),
      radius: 2.3
    },
    {
      id: 'aether-well',
      type: 'well',
      label: 'Aether Well — Press F for Full Energy + 15s Free Glide',
      pos: new THREE.Vector3(-24, 3.4, -10),
      radius: 2.8,
      cooldown: 0
    },
    {
      id: 'telescope',
      type: 'telescope',
      label: 'Sky Telescope — Press F to Scan All Uncollected Orbs',
      pos: new THREE.Vector3(24, 4.5, -8),
      radius: 2.8,
      cooldown: 0
    },
    {
      id: 'beacon-altar',
      type: 'altar',
      label: 'Beacon Altar — Press F to Banish All Void Wisps',
      pos: new THREE.Vector3(0, 5.5, -28),
      radius: 2.9,
      cooldown: 0
    }
  ];

  // 5 Treasure Chests across the open-world islands
  [
    { id: 'chest-1', x: 2.6, y: 0.0, z: -2.6 },
    { id: 'chest-2', x: -27, y: 3.0, z: -11.2 },
    { id: 'chest-3', x: 0, y: 5.0, z: -31.5 },
    { id: 'chest-4', x: -28, y: 6.0, z: 20.0 },
    { id: 'chest-5', x: 28, y: 7.0, z: 18.0 }
  ].forEach((cfg) => {
    const chestGroup = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.55, 0.7), mats.chest);
    base.position.y = 0.275;
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.25, 0.7), mats.chest);
    lid.position.y = 0.68;
    chestGroup.add(base, lid);
    chestGroup.position.set(cfg.x, cfg.y, cfg.z);
    worldGroup.add(chestGroup);
    interactables.push({
      id: cfg.id,
      type: 'chest',
      label: 'Treasure Chest — Press F to Open (+250 Sparks)',
      pos: new THREE.Vector3(cfg.x, cfg.y + 0.4, cfg.z),
      radius: 2.2,
      opened: false,
      lid
    });
  });

  // Launch Pads
  const launchPads = [
    { pos: new THREE.Vector3(-18.5, 3.05, -7.5), boostY: 15.5 },
    { pos: new THREE.Vector3(18.5, 4.05, -5.5), boostY: 15.5 },
    { pos: new THREE.Vector3(0, 5.05, -22.5), boostY: 15.5 },
    { pos: new THREE.Vector3(-24, 6.05, 16), boostY: 15.5 },
    { pos: new THREE.Vector3(24, 7.05, 15), boostY: 15.5 }
  ];
  launchPads.forEach((lp) => {
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.16, 1.5),
      new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 1.5 })
    );
    pad.position.copy(lp.pos);
    worldGroup.add(pad);
  });

  // Unlockable Aurora Sky Bridges
  const auroraGroup = new THREE.Group();
  auroraGroup.visible = false;
  worldGroup.add(auroraGroup);
  const bridgeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 });
  [
    [new THREE.Vector3(0, 0.1, 0), new THREE.Vector3(-24, 3.05, -10)],
    [new THREE.Vector3(0, 0.1, 0), new THREE.Vector3(24, 4.05, -8)],
    [new THREE.Vector3(0, 0.1, 0), new THREE.Vector3(0, 5.05, -28)]
  ].forEach(([start, end]) => {
    const dist = start.distanceTo(end);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.1, dist), bridgeMat);
    bridge.position.copy(start).lerp(end, 0.5);
    bridge.lookAt(end);
    auroraGroup.add(bridge);
  });

  const islands = [
    { x: 0, y: 0, z: 0, r: 9.5 },
    { x: -24, y: 3, z: -10, r: 6.4 },
    { x: 24, y: 4, z: -8, r: 6.2 },
    { x: 0, y: 5, z: -28, r: 6.8 },
    { x: -28, y: 6, z: 20, r: 5.8 },
    { x: 28, y: 7, z: 18, r: 5.5 },
    { x: -16, y: 8, z: -36, r: 5.5 },
    { x: 18, y: 9, z: -34, r: 5.4 }
  ];

  // True Voxel Ground Height Collision (checks EVERY block in voxelGrid!)
  function getGroundHeight(x, z, currentY) {
    const ix = Math.round(x);
    const iz = Math.round(z);
    let highest = null;

    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        const cx = ix + dx;
        const cz = iz + dz;
        if (Math.abs(x - cx) > 0.72 || Math.abs(z - cz) > 0.72) continue;

        const topSearch = Math.min(30, Math.floor(currentY + 0.65));
        for (let cy = topSearch; cy >= -16; cy--) {
          if (voxelGrid.has(keyOf(cx, cy, cz))) {
            const topSurface = cy + 1;
            if (highest === null || topSurface > highest) {
              highest = topSurface;
            }
            break;
          }
        }
      }
    }
    return highest;
  }

  function isSolidAt(x, y, z) {
    const ix = Math.round(x);
    const iy = Math.floor(y + 0.15);
    const iz = Math.round(z);
    return voxelGrid.has(keyOf(ix, iy, iz));
  }

  function updateWorld(dt, elapsed, onExplosion) {
    starField.rotation.y = elapsed * 0.006;
    vinylDisc.rotation.y = elapsed * 2.1;
    terminalCore.rotation.y = elapsed * 1.6;
    terminalCore.position.y = 1.35 + Math.sin(elapsed * 2.5) * 0.12;
    wellCrystal.rotation.y = elapsed * 1.4;
    wellCrystal.position.y = 4.1 + Math.sin(elapsed * 2.2) * 0.16;
    altarMesh.rotation.y = elapsed * 1.5;
    altarMesh.position.y = 6.2 + Math.sin(elapsed * 2.0) * 0.15;

    waterfalls.forEach((wf, i) => {
      wf.material.opacity = 0.68 + Math.sin(elapsed * 3.5 + i) * 0.12;
    });

    for (const item of interactables) {
      if (item.cooldown && item.cooldown > 0) {
        item.cooldown = Math.max(0, item.cooldown - dt);
      }
    }

    // Update block break debris particles
    for (let i = debris.length - 1; i >= 0; i--) {
      const p = debris[i];
      p.life -= dt;
      p.vy -= 14 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.x += dt * 6;
      p.mesh.rotation.y += dt * 6;
      p.mesh.scale.setScalar(Math.max(0.01, p.life * 1.3));
      if (p.life <= 0) {
        worldGroup.remove(p.mesh);
        debris.splice(i, 1);
      }
    }

    // Update active TNT fuses & detonate!
    for (let i = activeTNTs.length - 1; i >= 0; i--) {
      const tnt = activeTNTs[i];
      tnt.timer -= dt;
      tnt.mesh.visible = Math.floor(elapsed * 14) % 2 === 0;
      if (tnt.timer <= 0) {
        worldGroup.remove(tnt.mesh);
        activeTNTs.splice(i, 1);
        let destroyed = 0;
        for (let dx = -2; dx <= 2; dx++) {
          for (let dy = -2; dy <= 2; dy++) {
            for (let dz = -2; dz <= 2; dz++) {
              if (dx * dx + dy * dy + dz * dz <= 5.5) {
                if (removeVoxelRaw(tnt.x + dx, tnt.y + dy, tnt.z + dz)) {
                  destroyed += 1;
                }
              }
            }
          }
        }
        rebuildBatches();
        scheduleSave();
        spawnBlockDebris(tnt.x, tnt.y, tnt.z, 0xf97316, 18);
        if (onExplosion) onExplosion(new THREE.Vector3(tnt.x, tnt.y + 0.5, tnt.z), destroyed);
      }
    }
  }

  return {
    worldGroup,
    auroraGroup,
    islands,
    interactables,
    launchPads,
    voxelGrid,
    applySkyTheme,
    raycastVoxel,
    breakBlock,
    placeBlock,
    isSolidAt,
    saveWorld,
    resetWorld,
    getGroundHeight,
    updateWorld
  };
}
