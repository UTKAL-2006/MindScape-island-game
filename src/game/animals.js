import * as THREE from 'three';

function makeAnimalMesh(type) {
  const g = new THREE.Group();
  const legs = [];
  const wings = [];

  if (type === 'fox') {
    const orange = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.7 });
    const white = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.36, 0.75), orange);
    body.position.y = 0.38;
    body.castShadow = true;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.42), orange);
    head.position.set(0, 0.52, 0.48);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.18), white);
    snout.position.set(0, 0.44, 0.72);
    const earL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.08), dark);
    earL.position.set(-0.13, 0.76, 0.48);
    const earR = earL.clone();
    earR.position.x = 0.13;
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.45), orange);
    tail.position.set(0, 0.38, -0.55);
    tail.rotation.x = 0.25;
    const tailTip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.15), white);
    tailTip.position.set(0, 0.33, -0.78);

    [
      [-0.14, 0.14, 0.25],
      [0.14, 0.14, 0.25],
      [-0.14, 0.14, -0.25],
      [0.14, 0.14, -0.25]
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.26, 0.11), dark);
      leg.position.set(lx, ly, lz);
      legs.push(leg);
      g.add(leg);
    });

    g.add(body, head, snout, earL, earR, tail, tailTip);
  } else if (type === 'sheep') {
    const wool = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9 });
    const skin = new THREE.MeshStandardMaterial({ color: 0xf5d0fe, roughness: 0.75 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 0.85), wool);
    body.position.y = 0.54;
    body.castShadow = true;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.4, 0.42), skin);
    head.position.set(0, 0.66, 0.52);
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.04), eyeMat);
    eyeL.position.set(-0.11, 0.72, 0.74);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.11;

    [
      [-0.2, 0.16, 0.28],
      [0.2, 0.16, 0.28],
      [-0.2, 0.16, -0.28],
      [0.2, 0.16, -0.28]
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 0.14), skin);
      leg.position.set(lx, ly, lz);
      legs.push(leg);
      g.add(leg);
    });

    g.add(body, head, eyeL, eyeR);
  } else if (type === 'wolf') {
    const fur = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.65 });
    const eye = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.42, 0.82), fur);
    body.position.y = 0.44;
    body.castShadow = true;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.4, 0.44), fur);
    head.position.set(0, 0.6, 0.52);
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.05), eye);
    eyeL.position.set(-0.11, 0.65, 0.75);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.11;
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.42), fur);
    tail.position.set(0, 0.48, -0.55);
    [
      [-0.15, 0.16, 0.26],
      [0.15, 0.16, 0.26],
      [-0.15, 0.16, -0.26],
      [0.15, 0.16, -0.26]
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.3, 0.12), fur);
      leg.position.set(lx, ly, lz);
      legs.push(leg);
      g.add(leg);
    });
    g.add(body, head, eyeL, eyeR, tail);
  } else {
    // Voxel Bee
    const yellow = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.25 });
    const brown = new THREE.MeshStandardMaterial({ color: 0x451a03 });
    const wingMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.65, side: THREE.DoubleSide });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.44), yellow);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.12), brown);
    const wingL = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.22), wingMat);
    wingL.rotation.x = Math.PI / 2;
    wingL.position.set(-0.24, 0.18, 0);
    const wingR = wingL.clone();
    wingR.position.x = 0.24;
    wings.push(wingL, wingR);
    g.add(body, stripe, wingL, wingR);
  }

  return { group: g, legs, wings };
}

export function createAnimalManager(scene, islands) {
  const animals = [];
  const particles = [];

  const spawns = [
    { type: 'fox', name: 'Pixel Fox', islandIdx: 0, ox: -5.2, oz: 2.2 },
    { type: 'sheep', name: 'Cloud Sheep', islandIdx: 0, ox: 5.5, oz: 1.8 },
    { type: 'bee', name: 'Honey Bee', islandIdx: 0, ox: -4.8, oz: -4.2, flying: true },
    { type: 'fox', name: 'Sakura Fox', islandIdx: 1, ox: 1.8, oz: 1.6 },
    { type: 'bee', name: 'Blossom Bee', islandIdx: 1, ox: -1.5, oz: -1.5, flying: true },
    { type: 'wolf', name: 'Crystal Wolf', islandIdx: 2, ox: -1.8, oz: 1.4 },
    { type: 'sheep', name: 'Ruins Sheep', islandIdx: 3, ox: 2.0, oz: 1.6 }
  ];

  spawns.forEach((sp, i) => {
    const isl = islands[sp.islandIdx];
    const { group, legs, wings } = makeAnimalMesh(sp.type);
    const baseY = isl.y + (sp.flying ? 1.5 : 0);
    group.position.set(isl.x + sp.ox, baseY, isl.z + sp.oz);
    scene.add(group);

    animals.push({
      id: `animal-${i}`,
      name: sp.name,
      type: sp.type,
      island: isl,
      flying: !!sp.flying,
      group,
      legs,
      wings,
      angle: Math.random() * Math.PI * 2,
      waitTimer: Math.random() * 2,
      petCooldown: 0
    });
  });

  function spawnHearts(pos) {
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.14, 0.14),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xf472b6 : 0xfde047 })
      );
      m.position.copy(pos).add(new THREE.Vector3((Math.random() - 0.5) * 0.6, 0.9, (Math.random() - 0.5) * 0.6));
      scene.add(m);
      particles.push({ mesh: m, life: 1.0, vy: 1.2 + Math.random() * 0.6 });
    }
  }

  function spawnAnimalAt(type, pos) {
    const { group, legs, wings } = makeAnimalMesh(type);
    group.position.set(pos.x, pos.y + (type === 'bee' ? 1.4 : 0), pos.z);
    scene.add(group);
    const names = { fox: 'Sky Fox', sheep: 'Fluffy Sheep', bee: 'Sky Bee', wolf: 'Crystal Wolf' };
    const animal = {
      id: `animal-${Date.now()}-${Math.random()}`,
      name: names[type] || 'Companion',
      type,
      island: { x: Math.round(pos.x), y: Math.round(pos.y), z: Math.round(pos.z), r: 7.5 },
      flying: type === 'bee',
      group,
      legs,
      wings,
      angle: Math.random() * Math.PI * 2,
      waitTimer: 0.4,
      petCooldown: 0
    };
    animals.push(animal);
    spawnHearts(group.position);
    return animal;
  }

  function petAnimal(animal) {
    if (animal.petCooldown > 0) return false;
    animal.petCooldown = 4.0;
    spawnHearts(animal.group.position);
    return true;
  }

  function update(dt, elapsed) {
    for (const a of animals) {
      if (a.petCooldown > 0) a.petCooldown = Math.max(0, a.petCooldown - dt);

      if (a.waitTimer > 0) {
        a.waitTimer -= dt;
        if (a.waitTimer <= 0) {
          a.angle += (Math.random() - 0.5) * 2.4;
        }
      } else {
        const speed = a.flying ? 2.1 : 1.35;
        const nx = a.group.position.x + Math.sin(a.angle) * speed * dt;
        const nz = a.group.position.z + Math.cos(a.angle) * speed * dt;
        const distFromIslandCenter = Math.hypot(nx - a.island.x, nz - a.island.z);

        // Keep out of study interior on central island & within island rim
        const insideStudy = a.island.x === 0 && a.island.z === 0 && Math.abs(nx) < 4.7 && nz > -4.3 && nz < 4.0;
        if (distFromIslandCenter > a.island.r - 1.4 || insideStudy) {
          a.angle += Math.PI * 0.75;
          a.waitTimer = 0.6;
        } else {
          a.group.position.x = nx;
          a.group.position.z = nz;
          if (Math.random() < 0.008) a.waitTimer = 1.2 + Math.random() * 1.5;
        }
      }

      a.group.rotation.y = a.angle;

      if (a.flying) {
        a.group.position.y = a.island.y + 1.55 + Math.sin(elapsed * 4.5 + a.island.x) * 0.25;
        a.wings.forEach((w, idx) => {
          w.rotation.z = (idx === 0 ? 1 : -1) * Math.sin(elapsed * 28) * 0.55;
        });
      } else {
        const moving = a.waitTimer <= 0;
        a.legs.forEach((leg, idx) => {
          leg.rotation.x = moving ? Math.sin(elapsed * 9 + idx * Math.PI) * 0.45 : 0;
        });
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.rotation.y += dt * 4;
      p.mesh.scale.setScalar(Math.max(0.01, p.life));
      if (p.life <= 0) {
        scene.remove(p.mesh);
        particles.splice(i, 1);
      }
    }
  }

  return { animals, spawnAnimalAt, petAnimal, update };
}
