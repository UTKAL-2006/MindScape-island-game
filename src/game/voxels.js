import * as THREE from 'three';

function makeCanvasTexture(drawFn, size = 16, repeat = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (repeat !== 1) tex.repeat.set(repeat, repeat);
  return tex;
}

function seededNoise(x, y, seed = 1) {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

export const HOTBAR_BLOCKS = [
  { type: 'grass', name: 'Grass', color: '#348c47' },
  { type: 'planks', name: 'Oak Planks', color: '#a9713d' },
  { type: 'stone', name: 'Stone', color: '#526075' },
  { type: 'glass', name: 'Glass', color: '#7dd3fc' },
  { type: 'glowstone', name: 'Glowstone', color: '#facc15' },
  { type: 'amethyst', name: 'Amethyst', color: '#a78bfa' },
  { type: 'sakuraLeaves', name: 'Sakura', color: '#f472b6' },
  { type: 'sandstone', name: 'Sandstone', color: '#d6b37c' },
  { type: 'tnt', name: 'TNT', color: '#ef4444' }
];

export const SKY_THEMES = [
  { name: 'Cosmic Night', bg: 0x04060d, fog: 0.0065, hemiSky: 0x93c5fd, hemiGround: 0x0b1120, sunCol: 0xfffbeb, sunInt: 1.45 },
  { name: 'Golden Sunset', bg: 0x1e1326, fog: 0.007, hemiSky: 0xfdba74, hemiGround: 0x1e1b4b, sunCol: 0xfb923c, sunInt: 1.65 },
  { name: 'Sky Day', bg: 0x1e3a5f, fog: 0.0055, hemiSky: 0xe0f2fe, hemiGround: 0x1e293b, sunCol: 0xffffff, sunInt: 1.75 }
];

export function createVoxelMaterials() {
  const grassTopTex = makeCanvasTexture((ctx, s) => {
    const greens = ['#2b7a3d', '#348c47', '#246833', '#3ea152', '#1f5b2d'];
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        ctx.fillStyle = greens[Math.floor(seededNoise(x, y, 1) * greens.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const grassSideTex = makeCanvasTexture((ctx, s) => {
    const dirts = ['#5b3d28', '#6b472f', '#4e3320', '#775137'];
    const greens = ['#2b7a3d', '#348c47', '#3ea152'];
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const drip = 3 + Math.floor(seededNoise(x, 0, 9) * 3);
        ctx.fillStyle =
          y < drip
            ? greens[Math.floor(seededNoise(x, y, 2) * greens.length)]
            : dirts[Math.floor(seededNoise(x, y, 3) * dirts.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const dirtTex = makeCanvasTexture((ctx, s) => {
    const dirts = ['#5b3d28', '#6b472f', '#4e3320', '#775137'];
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        ctx.fillStyle = dirts[Math.floor(seededNoise(x, y, 4) * dirts.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const stoneTex = makeCanvasTexture((ctx, s) => {
    const stones = ['#475569', '#334155', '#526075', '#3e4c60'];
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        ctx.fillStyle = stones[Math.floor(seededNoise(x, y, 5) * stones.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const mossyCobbleTex = makeCanvasTexture((ctx, s) => {
    const cols = ['#475569', '#334155', '#526075', '#2b7a3d', '#348c47'];
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const r = seededNoise(x, y, 6);
        const idx = r > 0.72 ? (r > 0.86 ? 4 : 3) : Math.floor(r * 4) % 3;
        ctx.fillStyle = cols[idx];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const sandstoneTex = makeCanvasTexture((ctx, s) => {
    const cols = ['#d6b37c', '#c79f66', '#e3c491', '#b88f56'];
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const band = y % 4 === 0 ? 3 : Math.floor(seededNoise(x, y, 7) * 3);
        ctx.fillStyle = cols[band];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const planksTex = makeCanvasTexture((ctx, s) => {
    const woods = ['#9c6635', '#a9713d', '#8c592b', '#b57c47'];
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        if (y % 4 === 0 || (x === 8 && y % 8 < 4) || (x === 0 && y % 8 >= 4)) {
          ctx.fillStyle = '#683f1c';
        } else {
          ctx.fillStyle = woods[Math.floor(seededNoise(x, y, 8) * woods.length)];
        }
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const sakuraTex = makeCanvasTexture((ctx, s) => {
    const pinks = ['#f472b6', '#ec4899', '#f9a8d4', '#db2777'];
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        ctx.fillStyle = pinks[Math.floor(seededNoise(x, y, 11) * pinks.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const glowstoneTex = makeCanvasTexture((ctx, s) => {
    const glows = ['#fde047', '#facc15', '#fb923c', '#fef08a', '#f59e0b'];
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const border = x === 0 || y === 0 || x === s - 1 || y === s - 1;
        ctx.fillStyle = border ? '#b45309' : glows[Math.floor(seededNoise(x, y, 12) * glows.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const amethystTex = makeCanvasTexture((ctx, s) => {
    const cols = ['#8b5cf6', '#a78bfa', '#c4b5fd', '#6d28d9', '#38bdf8'];
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const diag = (x + y) % 5 === 0 ? 2 : Math.floor(seededNoise(x, y, 13) * 4);
        ctx.fillStyle = cols[diag];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const aetherBlockTex = makeCanvasTexture((ctx, s) => {
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const edge = x === 0 || y === 0 || x === s - 1 || y === s - 1;
        const inner = x === 2 || y === 2 || x === s - 3 || y === s - 3;
        if (edge) ctx.fillStyle = '#38bdf8';
        else if (inner) ctx.fillStyle = '#7dd3fc';
        else ctx.fillStyle = '#0f172a';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const glassBlockTex = makeCanvasTexture((ctx, s) => {
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const edge = x === 0 || y === 0 || x === s - 1 || y === s - 1;
        const streak = x + y === 5 || x + y === 6 || x + y === 19;
        ctx.fillStyle = edge ? '#bae6fd' : streak ? '#e0f2fe' : '#38bdf8';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const tntSideTex = makeCanvasTexture((ctx, s) => {
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        if (y >= 5 && y <= 10) {
          ctx.fillStyle = '#f8fafc';
        } else {
          ctx.fillStyle = x % 2 === 0 ? '#dc2626' : '#b91c1c';
        }
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = '#0f172a';
    // Simple pixel "T N T" letters on band
    ctx.fillRect(2, 6, 3, 1);
    ctx.fillRect(3, 6, 1, 4);
    ctx.fillRect(6, 6, 1, 4);
    ctx.fillRect(7, 7, 1, 1);
    ctx.fillRect(8, 8, 1, 1);
    ctx.fillRect(9, 6, 1, 4);
    ctx.fillRect(11, 6, 3, 1);
    ctx.fillRect(12, 6, 1, 4);
  });

  const chestTex = makeCanvasTexture((ctx, s) => {
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const border = x === 0 || y === 0 || x === s - 1 || y === s - 1;
        const seam = y === 5;
        const latch = y >= 4 && y <= 7 && x >= 6 && x <= 9;
        if (latch) ctx.fillStyle = '#facc15';
        else if (border || seam) ctx.fillStyle = '#3f230e';
        else ctx.fillStyle = '#9a5b25';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const grassMat = [
    new THREE.MeshStandardMaterial({ map: grassSideTex, roughness: 0.85 }),
    new THREE.MeshStandardMaterial({ map: grassSideTex, roughness: 0.85 }),
    new THREE.MeshStandardMaterial({ map: grassTopTex, roughness: 0.82 }),
    new THREE.MeshStandardMaterial({ map: dirtTex, roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ map: grassSideTex, roughness: 0.85 }),
    new THREE.MeshStandardMaterial({ map: grassSideTex, roughness: 0.85 })
  ];

  return {
    grass: grassMat,
    dirt: new THREE.MeshStandardMaterial({ map: dirtTex, roughness: 0.92 }),
    stone: new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.82, metalness: 0.08 }),
    mossyCobble: new THREE.MeshStandardMaterial({ map: mossyCobbleTex, roughness: 0.85 }),
    sandstone: new THREE.MeshStandardMaterial({ map: sandstoneTex, roughness: 0.78 }),
    planks: new THREE.MeshStandardMaterial({ map: planksTex, roughness: 0.65 }),
    sakuraLeaves: new THREE.MeshStandardMaterial({
      map: sakuraTex,
      emissive: 0x9d174d,
      emissiveIntensity: 0.2,
      roughness: 0.65
    }),
    glowstone: new THREE.MeshStandardMaterial({
      map: glowstoneTex,
      emissive: 0xfbbf24,
      emissiveIntensity: 1.55,
      roughness: 0.35
    }),
    amethyst: new THREE.MeshStandardMaterial({
      map: amethystTex,
      emissive: 0x7c3aed,
      emissiveIntensity: 0.75,
      roughness: 0.14,
      metalness: 0.45
    }),
    water: new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.35,
      roughness: 0.06,
      metalness: 0.25,
      transmission: 0.35,
      transparent: true,
      opacity: 0.82
    }),
    glass: new THREE.MeshPhysicalMaterial({
      map: glassBlockTex,
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.46,
      roughness: 0.08,
      metalness: 0.2
    }),
    paneGlass: new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.22,
      roughness: 0.08,
      metalness: 0.2,
      side: THREE.DoubleSide
    }),
    aetherBlock: new THREE.MeshStandardMaterial({
      map: aetherBlockTex,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.9,
      roughness: 0.2,
      metalness: 0.4
    }),
    tnt: new THREE.MeshStandardMaterial({
      map: tntSideTex,
      emissive: 0x991b1b,
      emissiveIntensity: 0.25,
      roughness: 0.6
    }),
    chest: new THREE.MeshStandardMaterial({
      map: chestTex,
      roughness: 0.45,
      metalness: 0.2
    })
  };
}

export function createCosmicEnvMap(renderer) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#09152e');
  grad.addColorStop(0.35, '#172554');
  grad.addColorStop(0.55, '#0f766e');
  grad.addColorStop(0.75, '#1e1b4b');
  grad.addColorStop(1, '#020617');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.22)' : 'rgba(232, 121, 249, 0.16)';
    ctx.beginPath();
    ctx.ellipse((i * 53) % 512, 70 + (i % 5) * 22, 48, 8, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envMap = pmrem.fromEquirectangular(tex).texture;
  tex.dispose();
  pmrem.dispose();
  return envMap;
}
