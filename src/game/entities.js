import * as THREE from 'three';
import { CATEGORIES } from './constants.js';

export function createPlayer(scene) {
  const group = new THREE.Group();
  group.position.set(0, 0.25, 2.2);
  scene.add(group);

  // Stylized explorer avatar
  const suitMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.45,
    roughness: 0.3
  });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.6 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.7 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.34), suitMat);
  torso.position.y = 0.96;
  torso.castShadow = true;
  group.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 16), skinMat);
  head.position.y = 1.62;
  head.castShadow = true;
  group.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.285, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hair.position.set(0, 1.66, -0.02);
  group.add(hair);

  // Jetpack backpack + glowing thrusters
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.48, 0.22), accentMat);
  pack.position.set(0, 1.0, -0.25);
  group.add(pack);

  const thrusterLeft = new THREE.Mesh(
    new THREE.ConeGeometry(0.09, 0.32, 10),
    new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.85 })
  );
  thrusterLeft.position.set(-0.12, 0.66, -0.26);
  thrusterLeft.rotation.x = Math.PI;
  const thrusterRight = thrusterLeft.clone();
  thrusterRight.position.x = 0.12;
  group.add(thrusterLeft, thrusterRight);

  // Limbs
  const limbGeo = new THREE.BoxGeometry(0.16, 0.56, 0.16);
  const leftLeg = new THREE.Mesh(limbGeo, hairMat);
  leftLeg.position.set(-0.14, 0.32, 0);
  const rightLeg = new THREE.Mesh(limbGeo, hairMat);
  rightLeg.position.set(0.14, 0.32, 0);
  const leftArm = new THREE.Mesh(limbGeo, suitMat);
  leftArm.position.set(-0.39, 0.95, 0);
  const rightArm = new THREE.Mesh(limbGeo, suitMat);
  rightArm.position.set(0.39, 0.95, 0);
  group.add(leftLeg, rightLeg, leftArm, rightArm);

  // Aether Pulse shockwave ring
  const pulseRing = new THREE.Mesh(
    new THREE.RingGeometry(0.5, 0.85, 32),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0
    })
  );
  pulseRing.rotation.x = -Math.PI / 2;
  pulseRing.position.y = 0.5;
  group.add(pulseRing);

  const state = {
    velocity: new THREE.Vector3(),
    grounded: false,
    aether: 100,
    maxAether: 100,
    freeGlideTimer: 0,
    pulseTimer: 0,
    pulseRadius: 0,
    invulnTimer: 0,
    facingYaw: 0
  };

  function triggerPulse(hasNovaUpgrade) {
    if (state.pulseTimer > 0 || state.aether < 18) return false;
    state.aether = Math.max(0, state.aether - 18);
    state.pulseTimer = 0.55;
    state.pulseRadius = hasNovaUpgrade ? 9.5 : 6.2;
    return true;
  }

  function update(dt, elapsed, keys, cameraYaw, getGroundHeight, upgrades, creativeFly = false, isSolidAt = null) {
    const moveSpeed = creativeFly ? 12.5 : upgrades.has('jetpack-boost') ? 10.5 : 7.6;
    const airControl = creativeFly ? 13.5 : upgrades.has('jetpack-boost') ? 11.5 : 8.5;

    let forward = 0;
    let strafe = 0;
    if (keys['KeyW'] || keys['ArrowUp']) forward += 1;
    if (keys['KeyS'] || keys['ArrowDown']) forward -= 1;
    if (keys['KeyA'] || keys['ArrowLeft']) strafe -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) strafe += 1;

    const inputLen = Math.hypot(forward, strafe);
    const moveDir = new THREE.Vector3();
    if (inputLen > 0) {
      forward /= inputLen;
      strafe /= inputLen;
      const sinY = Math.sin(cameraYaw);
      const cosY = Math.cos(cameraYaw);
      moveDir.x = -sinY * forward + cosY * strafe;
      moveDir.z = -cosY * forward - sinY * strafe;
    }

    const speed = state.grounded ? moveSpeed : airControl;
    const accel = state.grounded ? 18 : 10;
    state.velocity.x = THREE.MathUtils.lerp(state.velocity.x, moveDir.x * speed, Math.min(1, accel * dt));
    state.velocity.z = THREE.MathUtils.lerp(state.velocity.z, moveDir.z * speed, Math.min(1, accel * dt));

    // Vertical controls: Jump / Q & E / Space Glide / Creative Fly
    const flyUp = keys['KeyQ'] || ((creativeFly || !state.grounded) && keys['Space']);
    const flyDown = keys['KeyE'];

    if (!creativeFly && state.grounded && keys['Space']) {
      state.velocity.y = 7.8;
      state.grounded = false;
      state._justJumped = true;
    } else {
      state._justJumped = false;
    }

    if (creativeFly) {
      state.aether = state.maxAether;
      state.grounded = false;
      if (flyUp) state.velocity.y = 9.0;
      else if (flyDown) state.velocity.y = -9.0;
      else state.velocity.y = THREE.MathUtils.lerp(state.velocity.y, 0, Math.min(1, 12 * dt));
    } else {
      if (state.freeGlideTimer > 0) {
        state.freeGlideTimer = Math.max(0, state.freeGlideTimer - dt);
        state.aether = state.maxAether;
      }

      var thrustersActive = false;
      if (flyUp && state.aether > 1) {
        const climbPower = upgrades.has('jetpack-boost') ? 19.5 : 15.5;
        state.velocity.y = Math.min(state.velocity.y + climbPower * dt, 7.2);
        if (state.freeGlideTimer <= 0) {
          state.aether = Math.max(0, state.aether - 16 * dt);
        }
        thrustersActive = true;
      } else if (flyDown && !state.grounded) {
        state.velocity.y = Math.max(state.velocity.y - 20 * dt, -11);
      } else if (!state.grounded) {
        state.velocity.y -= 15.5 * dt;
        if (state.velocity.y < -4.5) state.velocity.y = -4.5;
      }
    }

    // Integrate position with optional voxel wall collision
    const prevX = group.position.x;
    const prevZ = group.position.z;
    group.position.x += state.velocity.x * dt;
    if (isSolidAt && isSolidAt(group.position.x, group.position.y + 0.85, group.position.z)) {
      group.position.x = prevX;
      state.velocity.x = 0;
    }
    group.position.z += state.velocity.z * dt;
    if (isSolidAt && isSolidAt(group.position.x, group.position.y + 0.85, group.position.z)) {
      group.position.z = prevZ;
      state.velocity.z = 0;
    }
    group.position.y += state.velocity.y * dt;

    // Ground collision check (disabled when climbing up in creative fly)
    const groundY = getGroundHeight(group.position.x, group.position.z, group.position.y);
    if (groundY !== null && group.position.y <= groundY + 0.08 && state.velocity.y <= 0.5) {
      group.position.y = groundY;
      state.velocity.y = 0;
      state.grounded = true;
    } else {
      state.grounded = false;
    }

    const activeFlyVisual = creativeFly || thrustersActive;

    // Void safety warp back to island stairs
    if (group.position.y < -13) {
      group.position.set(0, 2.5, 5.4);
      state.velocity.set(0, 0, 0);
      state.aether = Math.max(35, state.aether);
    }

    // Aether regeneration
    const regenRate = state.grounded ? 34 : upgrades.has('jetpack-boost') ? 10 : 5;
    if (!thrustersActive) {
      state.aether = Math.min(state.maxAether, state.aether + regenRate * dt);
    }

    // Face movement direction
    if (inputLen > 0.05) {
      const targetYaw = Math.atan2(moveDir.x, moveDir.z);
      let diff = targetYaw - state.facingYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      state.facingYaw += diff * Math.min(1, 12 * dt);
      group.rotation.y = state.facingYaw;
    }

    // Limb & thruster animation
    const horizSpeed = Math.hypot(state.velocity.x, state.velocity.z);
    if (state.grounded && horizSpeed > 0.4) {
      const swing = Math.sin(elapsed * 12) * 0.55;
      leftLeg.rotation.x = swing;
      rightLeg.rotation.x = -swing;
      leftArm.rotation.x = -swing * 0.7;
      rightArm.rotation.x = swing * 0.7;
    } else if (!state.grounded) {
      leftLeg.rotation.x = 0.28;
      rightLeg.rotation.x = -0.22;
      leftArm.rotation.x = -0.45;
      rightArm.rotation.x = -0.45;
    } else {
      leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, 0, 10 * dt);
      rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, 0, 10 * dt);
      leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, 0, 10 * dt);
      rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, 0, 10 * dt);
    }

    thrusterLeft.visible = !!activeFlyVisual;
    thrusterRight.visible = !!activeFlyVisual;
    if (activeFlyVisual) {
      const flicker = 0.8 + Math.sin(elapsed * 45) * 0.25;
      thrusterLeft.scale.y = flicker;
      thrusterRight.scale.y = flicker;
    }

    // Pulse animation
    if (state.pulseTimer > 0) {
      state.pulseTimer = Math.max(0, state.pulseTimer - dt);
      const progress = 1 - state.pulseTimer / 0.55;
      const scale = 1 + progress * state.pulseRadius;
      pulseRing.scale.set(scale, scale, 1);
      pulseRing.material.opacity = (1 - progress) * 0.85;
    } else {
      pulseRing.material.opacity = 0;
    }

    if (state.invulnTimer > 0) {
      state.invulnTimer = Math.max(0, state.invulnTimer - dt);
      torso.material.emissive.setHex(Math.floor(elapsed * 16) % 2 === 0 ? 0xf43f5e : 0x000000);
    } else {
      torso.material.emissive.setHex(0x000000);
    }

    return {
      justJumped: state._justJumped,
      position: group.position
    };
  }

  return { group, state, triggerPulse, update };
}

export function createOrbManager(scene, initialOrbs, labelsLayer, onSelectOrb) {
  const orbs = [];
  const linesGroup = new THREE.Group();
  scene.add(linesGroup);

  const hubAnchor = new THREE.Vector3(0, 2.2, -0.2);

  function spawnOrb(data) {
    const catInfo = CATEGORIES[data.category] || CATEGORIES.Projects;
    const group = new THREE.Group();

    const coreMat = new THREE.MeshStandardMaterial({
      color: catInfo.color,
      emissive: catInfo.color,
      emissiveIntensity: 0.75,
      roughness: 0.2,
      metalness: 0.1
    });
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.56, 20, 20), coreMat);
    group.add(core);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.045, 10, 36),
      new THREE.MeshBasicMaterial({
        color: catInfo.color,
        transparent: true,
        opacity: 0.72
      })
    );
    ring.rotation.x = Math.PI * 0.36;
    ring.rotation.y = Math.random() * Math.PI;
    group.add(ring);

    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.84, 16, 16),
      new THREE.MeshBasicMaterial({
        color: catInfo.color,
        transparent: true,
        opacity: 0.18
      })
    );
    group.add(halo);

    // Tall vertical beacon beam (shown during Sky Telescope Radar scan)
    const beaconBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.24, 34, 8),
      new THREE.MeshBasicMaterial({
        color: catInfo.color,
        transparent: true,
        opacity: 0.42
      })
    );
    beaconBeam.position.y = 14;
    beaconBeam.visible = false;
    group.add(beaconBeam);

    // Tether line to Study Hub (visible once collected)
    const tetherGeo = new THREE.BufferGeometry().setFromPoints([hubAnchor, new THREE.Vector3()]);
    const tetherMat = new THREE.LineBasicMaterial({
      color: catInfo.color,
      transparent: true,
      opacity: 0.38
    });
    const tetherLine = new THREE.Line(tetherGeo, tetherMat);
    tetherLine.visible = false;
    linesGroup.add(tetherLine);

    // Label DOM pill
    const labelEl = document.createElement('button');
    labelEl.type = 'button';
    labelEl.className = 'orb-label';
    labelEl.innerHTML = `<span class="dot" style="background:${catInfo.hex}"></span><span>${data.title}</span><span class="status-tag">Orbit</span>`;
    labelEl.addEventListener('click', (e) => {
      e.stopPropagation();
      onSelectOrb(orbObj);
    });
    labelsLayer.appendChild(labelEl);

    const orbObj = {
      ...data,
      collected: false,
      group,
      core,
      ring,
      halo,
      beaconBeam,
      tetherLine,
      labelEl,
      worldPos: new THREE.Vector3(),
      links: [...(data.links || [])]
    };

    scene.add(group);
    orbs.push(orbObj);
    return orbObj;
  }

  initialOrbs.forEach(spawnOrb);

  // Link lines between connected collected orbs
  const linkLines = [];
  function rebuildLinkLines() {
    linkLines.forEach((l) => linesGroup.remove(l.line));
    linkLines.length = 0;

    const seen = new Set();
    for (const a of orbs) {
      for (const targetId of a.links) {
        const key = [a.id, targetId].sort().join('--');
        if (seen.has(key)) continue;
        seen.add(key);
        const b = orbs.find((o) => o.id === targetId);
        if (!b) continue;
        const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
        const mat = new THREE.LineBasicMaterial({
          color: 0xe2e8f0,
          transparent: true,
          opacity: 0.26
        });
        const line = new THREE.Line(geo, mat);
        linesGroup.add(line);
        linkLines.push({ a, b, line });
      }
    }
  }
  rebuildLinkLines();

  function addLink(idA, idB) {
    const a = orbs.find((o) => o.id === idA);
    const b = orbs.find((o) => o.id === idB);
    if (!a || !b || a === b) return false;
    if (a.links.includes(idB)) return false;
    a.links.push(idB);
    b.links.push(idA);
    rebuildLinkLines();
    return true;
  }

  function markCollected(orb) {
    if (orb.collected) return false;
    orb.collected = true;
    orb.tetherLine.visible = true;
    orb.halo.material.opacity = 0.28;
    const tag = orb.labelEl.querySelector('.status-tag');
    if (tag) {
      tag.textContent = 'Synced';
      tag.style.color = '#6ee7b7';
    }
    return true;
  }

  const projVec = new THREE.Vector3();

  let radarTimer = 0;

  function triggerRadar(seconds = 20) {
    radarTimer = seconds;
  }

  function update(dt, elapsed, camera, activeCategory, searchQuery, selectedId, viewMode) {
    if (radarTimer > 0) radarTimer = Math.max(0, radarTimer - dt);
    const query = searchQuery.trim().toLowerCase();

    for (const orb of orbs) {
      orb.beaconBeam.visible = radarTimer > 0 && !orb.collected;
      const speedMul = orb.collected ? 0.35 : 1;
      orb.angle += orb.speed * speedMul * dt;
      const bob = Math.sin(elapsed * 1.8 + orb.orbitRadius) * 0.45;
      const r = orb.collected ? Math.max(10.5, orb.orbitRadius * 0.85) : orb.orbitRadius;
      const x = Math.cos(orb.angle) * r;
      const z = Math.sin(orb.angle) * r;
      const y = orb.height + bob;

      orb.group.position.set(x, y, z);
      orb.worldPos.set(x, y, z);
      orb.ring.rotation.z += dt * 0.85;
      const pulse = orb.collected ? 1.08 + Math.sin(elapsed * 3) * 0.06 : 1;
      orb.core.scale.setScalar(pulse);

      // Update tether line endpoint
      if (orb.tetherLine.visible) {
        const posArr = orb.tetherLine.geometry.attributes.position.array;
        posArr[3] = x;
        posArr[4] = y;
        posArr[5] = z;
        orb.tetherLine.geometry.attributes.position.needsUpdate = true;
      }

      // Filter & label projection
      const catMatch = activeCategory === 'All' || orb.category === activeCategory;
      const textMatch =
        !query ||
        orb.title.toLowerCase().includes(query) ||
        orb.excerpt.toLowerCase().includes(query) ||
        orb.category.toLowerCase().includes(query);
      const visible = catMatch && textMatch;

      orb.group.visible = visible || viewMode === 'mindmap';
      orb.labelEl.classList.toggle('dimmed', !visible);
      orb.labelEl.classList.toggle('selected', orb.id === selectedId);

      projVec.copy(orb.worldPos).add(new THREE.Vector3(0, 1.05, 0)).project(camera);
      const inFront = projVec.z < 1 && projVec.z > -1;
      if (!inFront || (!visible && viewMode !== 'mindmap')) {
        orb.labelEl.style.display = 'none';
      } else {
        const sx = (projVec.x * 0.5 + 0.5) * window.innerWidth;
        const sy = (-projVec.y * 0.5 + 0.5) * window.innerHeight;
        const dist = camera.position.distanceTo(orb.worldPos);
        if (dist > 48 && viewMode !== 'mindmap' && orb.id !== selectedId) {
          orb.labelEl.style.display = 'none';
        } else {
          orb.labelEl.style.display = 'flex';
          orb.labelEl.style.left = `${sx}px`;
          orb.labelEl.style.top = `${sy}px`;
        }
      }
    }

    for (const item of linkLines) {
      const bothVisible = item.a.collected && item.b.collected;
      item.line.visible = bothVisible || viewMode === 'mindmap';
      item.line.material.opacity = bothVisible ? 0.42 : 0.14;
      const arr = item.line.geometry.attributes.position.array;
      arr[0] = item.a.worldPos.x;
      arr[1] = item.a.worldPos.y;
      arr[2] = item.a.worldPos.z;
      arr[3] = item.b.worldPos.x;
      arr[4] = item.b.worldPos.y;
      arr[5] = item.b.worldPos.z;
      item.line.geometry.attributes.position.needsUpdate = true;
    }
  }

  return {
    orbs,
    spawnOrb,
    markCollected,
    addLink,
    triggerRadar,
    update
  };
}

export function createWispManager(scene) {
  const wisps = [];
  const wispGeo = new THREE.OctahedronGeometry(0.55, 0);

  for (let i = 0; i < 5; i++) {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xbe123c,
      emissive: 0x9333ea,
      emissiveIntensity: 0.9,
      roughness: 0.3
    });
    const mesh = new THREE.Mesh(wispGeo, mat);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.8, 0.04, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.65 })
    );
    ring.rotation.x = Math.PI / 2;
    mesh.add(ring);
    scene.add(mesh);

    wisps.push({
      mesh,
      radius: 14.5 + i * 2.2,
      angle: (i / 5) * Math.PI * 2,
      speed: (i % 2 === 0 ? 1 : -1) * (0.28 + i * 0.03),
      height: 2.2 + (i % 3) * 2.1,
      respawnTimer: 0
    });
  }

  function update(dt, elapsed, playerPos, playerState, onBanish, onHitPlayer) {
    for (const w of wisps) {
      if (w.respawnTimer > 0) {
        w.respawnTimer -= dt;
        w.mesh.visible = false;
        continue;
      }
      w.mesh.visible = true;
      w.angle += w.speed * dt;
      w.mesh.position.set(
        Math.cos(w.angle) * w.radius,
        w.height + Math.sin(elapsed * 2.5 + w.radius) * 0.7,
        Math.sin(w.angle) * w.radius
      );
      w.mesh.rotation.y += dt * 3;
      w.mesh.rotation.x += dt * 1.5;

      const dist = w.mesh.position.distanceTo(playerPos);

      // Check Aether Pulse hit
      if (playerState.pulseTimer > 0.15 && dist <= playerState.pulseRadius + 0.9) {
        w.respawnTimer = 12;
        w.mesh.visible = false;
        onBanish();
        continue;
      }

      // Check collision with player
      if (dist < 1.35 && playerState.invulnTimer <= 0) {
        playerState.invulnTimer = 1.6;
        playerState.aether = Math.max(0, playerState.aether - 22);
        const pushDir = playerPos.clone().sub(w.mesh.position).normalize();
        playerState.velocity.addScaledVector(pushDir, 8);
        onHitPlayer();
      }
    }
  }

  function banishAll() {
    let count = 0;
    for (const w of wisps) {
      if (w.respawnTimer <= 0) {
        w.respawnTimer = 18;
        w.mesh.visible = false;
        count += 1;
      }
    }
    return count;
  }

  return { wisps, banishAll, update };
}
