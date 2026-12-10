import * as THREE from 'three';

/**
 * Builds an Argentine-style outdoor kitchen (quincho / parrilla) along the
 * right-side architectural privacy wall of the extended covered lanai
 * (x = 33.4 -> 36.15, z = 1.2 -> 14.8, facing inward toward -X / dining).
 *
 * Keeping the kitchen on the right side leaves the entire rear house wall
 * windows and original lanai sliding glass door completely unobstructed.
 *
 * Includes:
 * - House-side prep counter with under-counter stainless beverage fridge, sink & faucet
 * - Center firebrick-lined Argentine parrilla with charcoal/wood brasero, sloped
 *   V-grate, lifting rods & side hand-crank wheel (volante), plus firewood cubby
 * - Sculpted matte-black canopy hood & chimney flue rising through the wood ceiling & roof
 * - Yard-side serving counter with 3-drawer stainless stack & storage cabinet
 */
export function buildArgentineKitchen({
  scene,
  LANAI,
  EXT,
  MAT,
  box,
  canvasTexture,
  rng,
}) {
  const group = new THREE.Group();
  // Position against the inner face of the right-side privacy wall (x = EXT.x1 - 0.85)
  // and rotate -90 deg around Y so local +Z faces -X (inward toward dining)
  // and local +X runs from north (house) to south (yard).
  const wallInnerX = EXT.x1 - 0.85;
  const centerZ = (EXT.z0 + EXT.z1) / 2; // z = 8.0
  group.position.set(wallInnerX, 0, centerZ);
  group.rotation.y = -Math.PI / 2;
  scene.add(group);

  // Procedural brushed stainless steel texture for the all-stainless Argentine parrilla
  function brushedSteelTexture() {
    return canvasTexture(256, 256, (g, w, h) => {
      const r = rng(808);
      g.fillStyle = '#cfd5db';
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 2) {
        const v = 192 + Math.floor(r() * 34);
        g.fillStyle = `rgba(${v}, ${v + 4}, ${v + 8}, 0.45)`;
        g.fillRect(0, y, w, 1.5);
      }
      // Subtle vertical sheen gradient
      const grad = g.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, 'rgba(255,255,255,0.12)');
      grad.addColorStop(0.5, 'rgba(180,190,200,0.06)');
      grad.addColorStop(1, 'rgba(255,255,255,0.14)');
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);
    }, 2, 2);
  }

  // Honed dark granite / basalt countertop texture
  function graniteTexture() {
    return canvasTexture(256, 256, (g, w, h) => {
      const r = rng(912);
      g.fillStyle = '#2d3135';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 3500; i++) {
        const v = 35 + Math.floor(r() * 48);
        g.fillStyle = `rgba(${v}, ${v + 2}, ${v + 5}, 0.35)`;
        g.fillRect(r() * w, r() * h, 2, 2);
      }
    }, 4, 1);
  }

  const baseMat = new THREE.MeshStandardMaterial({ color: '#dcd6cb', roughness: 0.88 });
  const counterMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.28, metalness: 0.12, map: graniteTexture() });
  const steelMat = new THREE.MeshStandardMaterial({ color: '#d8dee4', roughness: 0.24, metalness: 0.88 });
  const brushedSteelMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.28, metalness: 0.84, map: brushedSteelTexture() });
  const steelLinerMat = new THREE.MeshStandardMaterial({ color: '#b8c0c8', roughness: 0.38, metalness: 0.82 });
  const darkIronMat = new THREE.MeshStandardMaterial({ color: '#1f2327', roughness: 0.55, metalness: 0.65 });
  const woodLogMat = new THREE.MeshStandardMaterial({ color: '#6b472b', roughness: 0.92 });
  const emberMat = new THREE.MeshStandardMaterial({ color: '#ff5a1f', emissive: '#e63900', emissiveIntensity: 1.4, roughness: 0.8 });
  const teakMat = new THREE.MeshStandardMaterial({ color: '#8f6239', roughness: 0.72 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: '#eae4d8', roughness: 0.88 });
  const slatMat = new THREE.MeshStandardMaterial({ color: '#7d5432', roughness: 0.78 });

  const y0 = LANAI.slabHeight;
  const counterH = 3.0;
  const depth = 2.75;
  const zBack = 0.05;
  const zCenter = zBack + depth / 2;
  const zFront = zBack + depth;

  // 13'-10" main run along right wall (z_world = 1.0 -> 14.8, meeting the north L-return cleanly)
  const kX0 = -7.0;
  const kX1 = 6.8;
  const kW = kX1 - kX0;

  // Parrilla bay bounds (5'-8" wide centered in kitchen)
  const pX0 = -2.6;
  const pX1 = 3.0;
  const pW = pX1 - pX0;
  const pCx = (pX0 + pX1) / 2;

  /* ── House-Side Prep Base + Counter (local x = -7.0 -> -2.6) ──────────── */
  const leftW = pX0 - kX0;
  const leftCx = (kX0 + pX0) / 2;
  box(leftW, counterH - 0.14, depth - 0.1, baseMat, leftCx, y0 + (counterH - 0.14) / 2, zCenter - 0.05, group);
  box(leftW + 0.08, 0.14, depth + 0.12, counterMat, leftCx, y0 + counterH - 0.07, zCenter + 0.04, group);

  // Undermount stainless sink & gooseneck faucet (clear of the north L-return corner)
  const sinkX = -3.85;
  box(1.8, 0.06, 1.45, darkIronMat, sinkX, y0 + counterH + 0.005, zCenter + 0.05, group);
  box(1.65, 0.05, 1.3, steelMat, sinkX, y0 + counterH + 0.01, zCenter + 0.05, group);
  const faucetStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.05, 12), steelMat);
  faucetStem.position.set(sinkX, y0 + counterH + 0.52, zBack + 0.45);
  group.add(faucetStem);
  const faucetSpout = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.035, 10, 16, Math.PI), steelMat);
  faucetSpout.position.set(sinkX, y0 + counterH + 1.02, zBack + 0.71);
  faucetSpout.rotation.y = Math.PI / 2;
  group.add(faucetSpout);

  // Access doors below sink
  box(1.75, 2.1, 0.06, steelMat, sinkX, y0 + 1.4, zFront - 0.04, group);
  box(0.04, 2.1, 0.08, darkIronMat, sinkX, y0 + 1.4, zFront - 0.02, group);

  /* ── Yard-Side Serving Counter + Drawers (local x = 3.0 -> 6.8) ───────── */
  const rightW = kX1 - pX1;
  const rightCx = (pX1 + kX1) / 2;
  box(rightW, counterH - 0.14, depth - 0.1, baseMat, rightCx, y0 + (counterH - 0.14) / 2, zCenter - 0.05, group);
  box(rightW + 0.08, 0.14, depth + 0.12, counterMat, rightCx, y0 + counterH - 0.07, zCenter + 0.04, group);

  // 3-drawer stainless stack
  for (let i = 0; i < 3; i++) {
    const dy = y0 + 0.58 + i * 0.76;
    box(1.85, 0.66, 0.06, steelMat, 4.15, dy, zFront - 0.04, group);
    box(0.8, 0.05, 0.1, darkIronMat, 4.15, dy + 0.14, zFront + 0.03, group);
  }
  // Storage door on far right
  box(1.4, 2.2, 0.06, steelMat, 5.95, y0 + 1.38, zFront - 0.04, group);
  box(0.05, 0.75, 0.1, darkIronMat, 5.4, y0 + 1.5, zFront + 0.03, group);

  /* ── Traditional Argentine Horno de Barro (Clay Wood-Fired Oven) ──────── */
  const ovenX = 5.0;
  const ovenZ = zCenter - 0.05;
  const ovenY = y0 + counterH;

  // Procedural warm hand-plastered adobe / barro clay texture
  const barroTex = canvasTexture(256, 256, (g, w, h) => {
    const r = rng(731);
    g.fillStyle = '#c48356';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) {
      const shade = r() > 0.5 ? 'rgba(155, 86, 46, 0.14)' : 'rgba(232, 188, 148, 0.14)';
      g.fillStyle = shade;
      g.fillRect(r() * w, r() * h, 4 + r() * 8, 2 + r() * 5);
    }
  }, 2, 2);
  const barroMat = new THREE.MeshStandardMaterial({ color: '#ffffff', map: barroTex, roughness: 0.92 });
  const brickArchMat = new THREE.MeshStandardMaterial({ color: '#9c4f34', roughness: 0.88 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#cfa352', roughness: 0.3, metalness: 0.82 });

  // Circular firebrick hearth plinth on counter
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.42, 0.18, 28), brickArchMat);
  plinth.position.set(ovenX, ovenY + 0.09, ovenZ);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  // Classic clay dome (horno de barro)
  const domeR = 1.32;
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(domeR, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.54),
    barroMat,
  );
  dome.scale.set(1, 1.06, 1);
  dome.position.set(ovenX, ovenY + 0.14, ovenZ);
  dome.castShadow = true;
  dome.receiveShadow = true;
  group.add(dome);

  // Protruding arched entry tunnel facing the chef aisle (+Z local)
  const archW = 1.06;
  const archH = 0.78;
  const archZ = ovenZ + 1.08;
  // Brick arch surround (left/right jambs + curved top)
  box(0.18, archH * 0.62, 0.55, brickArchMat, ovenX - archW / 2, ovenY + 0.18 + archH * 0.31, archZ, group);
  box(0.18, archH * 0.62, 0.55, brickArchMat, ovenX + archW / 2, ovenY + 0.18 + archH * 0.31, archZ, group);
  const archTop = new THREE.Mesh(new THREE.TorusGeometry(archW / 2, 0.12, 10, 18, Math.PI), brickArchMat);
  archTop.position.set(ovenX, ovenY + 0.18 + archH * 0.6, archZ + 0.16);
  group.add(archTop);

  // Dark oven interior + glowing wood-fire embers inside
  box(archW - 0.16, archH * 0.72, 0.25, darkIronMat, ovenX, ovenY + 0.18 + archH * 0.36, archZ - 0.06, group);
  for (let i = 0; i < 4; i++) {
    const emb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), emberMat);
    emb.position.set(ovenX - 0.24 + i * 0.16, ovenY + 0.28, archZ + 0.02);
    group.add(emb);
  }
  const ovenGlow = new THREE.PointLight('#ff7a29', 1.4, 7, 1.8);
  ovenGlow.position.set(ovenX, ovenY + 0.55, archZ + 0.25);
  group.add(ovenGlow);

  // Cast-iron oven door hinged open to the right with brass thermometer dial
  const doorG = new THREE.Group();
  doorG.position.set(ovenX + archW / 2 + 0.04, ovenY + 0.18, archZ + 0.24);
  doorG.rotation.y = 1.05; // swung open so you see the glowing fire
  box(0.86, 0.68, 0.06, darkIronMat, -0.43, 0.34, 0, doorG);
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 14), brassMat);
  dial.rotation.x = Math.PI / 2;
  dial.position.set(-0.43, 0.42, 0.04);
  doorG.add(dial);
  box(0.06, 0.26, 0.08, teakMat, -0.74, 0.32, 0.05, doorG);
  group.add(doorG);

  // Stainless chimney pipe rising from oven through wood ceiling & roof
  const ovenFlueBaseY = ovenY + 1.25;
  const ovenFlueTopY = LANAI.ceilingHeight + 3.8;
  const ovenFlueH = ovenFlueTopY - ovenFlueBaseY;
  const ovenFlue = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, ovenFlueH, 16), steelMat);
  ovenFlue.position.set(ovenX, ovenFlueBaseY + ovenFlueH / 2, ovenZ + 0.52);
  ovenFlue.castShadow = true;
  group.add(ovenFlue);
  // Conical stainless rain cap above roof
  const ovenCap = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.22, 16), steelMat);
  ovenCap.position.set(ovenX, ovenFlueTopY + 0.24, ovenZ + 0.52);
  group.add(ovenCap);

  /* ── Center Argentine Parrilla + Firewood Cubby (local x = -2.6 -> 3.0) ── */
  box(0.5, counterH - 0.14, depth - 0.1, baseMat, pX0 + 0.25, y0 + (counterH - 0.14) / 2, zCenter - 0.05, group);
  box(0.5, counterH - 0.14, depth - 0.1, baseMat, pX1 - 0.25, y0 + (counterH - 0.14) / 2, zCenter - 0.05, group);
  box(pW, 0.28, depth - 0.1, baseMat, pCx, y0 + 0.14, zCenter - 0.05, group);
  // Hearth slab at counter height
  box(pW, 0.24, depth + 0.08, counterMat, pCx, y0 + counterH - 0.12, zCenter + 0.02, group);

  // Stacked hardwood / quebracho logs inside the firewood cubby
  const logGeo = new THREE.CylinderGeometry(0.16, 0.18, 1.85, 10);
  logGeo.rotateX(Math.PI / 2);
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 9; col++) {
      const lx = pX0 + 0.78 + col * 0.46 + (row % 2) * 0.12;
      if (lx > pX1 - 0.78) continue;
      const ly = y0 + 0.46 + row * 0.34;
      const log = new THREE.Mesh(logGeo, woodLogMat);
      log.position.set(lx, ly, zCenter + 0.2);
      log.castShadow = true;
      group.add(log);
    }
  }

  // All-stainless-steel Argentine parrilla firebox enclosure (walls, back & hearth pan)
  const boxH = 2.6;
  const hearthY = y0 + counterH;
  box(pW - 0.14, 0.14, depth - 0.16, steelLinerMat, pCx, hearthY + 0.07, zCenter, group);
  box(pW - 0.14, boxH, 0.24, brushedSteelMat, pCx, hearthY + boxH / 2, zBack + 0.2, group);
  box(0.22, boxH, depth - 0.16, brushedSteelMat, pX0 + 0.19, hearthY + boxH / 2, zCenter, group);
  box(0.22, boxH, depth - 0.16, brushedSteelMat, pX1 - 0.19, hearthY + boxH / 2, zCenter, group);
  // Stainless front drip-channel lip & bevel trim
  box(pW - 0.12, 0.16, 0.14, steelMat, pCx, hearthY + 0.12, zFront - 0.05, group);

  // Sloped all-stainless V-grates (parrilla grill surface)
  const grateW = 3.2;
  const grateCx = pX0 + 2.05;
  const grateY = hearthY + 0.85;
  box(grateW, 0.06, 1.85, steelLinerMat, grateCx, grateY, zCenter + 0.08, group);
  for (let i = 0; i < 12; i++) {
    const gx = grateCx - grateW / 2 + 0.14 + (i * (grateW - 0.28)) / 11;
    box(0.05, 0.07, 1.78, steelMat, gx, grateY + 0.03, zCenter + 0.08, group);
  }
  // Vertical stainless guide rods
  for (const rx of [grateCx - grateW / 2 + 0.06, grateCx + grateW / 2 - 0.06]) {
    box(0.06, 2.2, 0.06, steelMat, rx, hearthY + 1.15, zCenter + 0.08, group);
  }
  // Top stainless axle bar & iconic Argentine stainless side crank wheel (volante)
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, pW - 0.16, 12), steelMat);
  axle.rotation.z = Math.PI / 2;
  axle.position.set(pCx, hearthY + 2.15, zCenter + 0.08);
  group.add(axle);

  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.045, 10, 24), steelMat);
  wheel.rotation.y = Math.PI / 2;
  wheel.position.set(pX1 + 0.08, hearthY + 1.75, zCenter + 0.45);
  group.add(wheel);
  for (let a = 0; a < 4; a++) {
    const spoke = box(0.04, 0.86, 0.04, steelMat, pX1 + 0.08, hearthY + 1.75, zCenter + 0.45, group);
    spoke.rotation.x = (a * Math.PI) / 4;
  }

  // Stainless steel brasero (firebox cage on the yard side of the parrilla) with glowing embers
  const braseroX = pX1 - 1.05;
  box(1.1, 0.08, 1.55, steelLinerMat, braseroX, hearthY + 0.28, zCenter + 0.05, group);
  for (let i = 0; i < 5; i++) {
    const bz = zCenter - 0.6 + i * 0.32;
    box(1.1, 0.05, 0.05, steelMat, braseroX, hearthY + 0.62, bz, group);
    box(1.1, 0.05, 0.05, steelMat, braseroX, hearthY + 0.96, bz, group);
  }
  // Glowing charcoal/ember bed
  for (let i = 0; i < 8; i++) {
    const ex = braseroX - 0.32 + (i % 4) * 0.21;
    const ez = zCenter - 0.25 + Math.floor(i / 4) * 0.48;
    const ember = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), emberMat);
    ember.position.set(ex, hearthY + 0.38, ez);
    group.add(ember);
  }

  /* ── Sculpted Brushed-Stainless Canopy Hood & Flue Rising Through Ceiling ─ */
  const hoodBaseY = hearthY + boxH + 0.1; // ~6.05 ft above grade
  const hoodMidY = hoodBaseY + 1.45;
  const flueTopY = LANAI.ceilingHeight + 4.2; // rises cleanly through ceiling & sloped roof

  // Lower stainless apron skirt
  box(pW + 0.32, 0.38, depth + 0.22, brushedSteelMat, pCx, hoodBaseY + 0.19, zCenter + 0.06, group);

  // Tapered brushed-stainless pyramid canopy
  const canopyH = hoodMidY - (hoodBaseY + 0.38);
  const canopyGeo = new THREE.CylinderGeometry(0.95, 1.0, canopyH, 4);
  canopyGeo.rotateY(Math.PI / 4);
  const canopy = new THREE.Mesh(canopyGeo, brushedSteelMat);
  canopy.scale.set((pW + 0.22) / Math.SQRT2, 1, (depth + 0.14) / Math.SQRT2);
  canopy.position.set(pCx, hoodBaseY + 0.38 + canopyH / 2, zCenter + 0.05);
  canopy.castShadow = true;
  group.add(canopy);

  // Rectangular brushed-stainless chimney flue rising up through wood ceiling & roof
  const flueH = flueTopY - hoodMidY;
  box(2.1, flueH, 1.4, brushedSteelMat, pCx, hoodMidY + flueH / 2, zBack + 1.1, group);
  // Stainless chimney rain cap above roof
  box(2.45, 0.16, 1.75, steelMat, pCx, flueTopY + 0.32, zBack + 1.1, group);
  for (const sx of [-0.95, 0.95]) {
    for (const sz of [-0.58, 0.58]) {
      box(0.08, 0.32, 0.08, steelMat, pCx + sx, flueTopY + 0.16, zBack + 1.1 + sz, group);
    }
  }

  // Warm under-hood task light strip
  const hoodGlow = new THREE.Mesh(
    new THREE.BoxGeometry(pW - 0.75, 0.06, 0.22),
    new THREE.MeshBasicMaterial({ color: '#ffdfad' }),
  );
  hoodGlow.position.set(pCx, hoodBaseY + 0.03, zCenter + 0.4);
  group.add(hoodGlow);

  const grillLight = new THREE.PointLight('#ffaa55', 2.4, 14, 1.6);
  grillLight.position.set(pCx, hoodBaseY - 0.15, zCenter + 0.2);
  group.add(grillLight);

  /* ── Subtle Charcoal Backsplash Tile Along Right Privacy Wall ─────────── */
  const splashMat = new THREE.MeshStandardMaterial({ color: '#3b4046', roughness: 0.6 });
  box(kW, 1.75, 0.08, splashMat, (kX0 + kX1) / 2, y0 + counterH + 0.88, zBack + 0.02, group);

  /* ── Connected L/U-Shaped Peninsula Counter & 4-Seat Bar ──────────────── */
  // Connects the main right-wall counter across the north (rear house wall) edge
  // into the parallel bar peninsula, keeping a 4'-0" chef aisle open on the yard end.
  const islBaseD = 2.1;
  const islBackZ = 6.86;
  const islBaseCz = islBackZ + islBaseD / 2; // 7.91
  const islTopD = 3.2; // 1.0 ft cantilevered bar overhang on guest (+Z) side
  const islTopCz = islBackZ - 0.1 + islTopD / 2; // 8.36 (local z = 6.76 -> 9.96)

  // 1) North connecting bridge leg along the rear wood feature wall (local x = -7.75 -> -5.35)
  const bridgeX0 = -7.75; // z_world = 0.25 (cleanly clear of z=0 wood wall)
  const bridgeX1 = -5.35; // z_world = 2.65 (2'-5" deep connecting counter)
  const bridgeD = bridgeX1 - bridgeX0;
  const bridgeCx = (bridgeX0 + bridgeX1) / 2;
  const bridgeZ0 = zFront - 0.15; // overlaps main counter base seamlessly
  const bridgeZ1 = islBackZ + 0.15; // overlaps bar peninsula base seamlessly
  const bridgeSpan = bridgeZ1 - bridgeZ0;
  const bridgeCz = (bridgeZ0 + bridgeZ1) / 2;

  box(bridgeD, counterH - 0.14, bridgeSpan, baseMat, bridgeCx, y0 + (counterH - 0.14) / 2, bridgeCz, group);
  // Continuous granite top across the connecting bridge
  box(bridgeD + 0.16, 0.14, bridgeSpan + 0.2, counterMat, bridgeCx, y0 + counterH - 0.07, bridgeCz, group);
  // Recessed dark toe-kick on chef-facing side of bridge
  box(0.18, 0.3, bridgeSpan - 0.2, darkIronMat, bridgeX1 - 0.09, y0 + 0.15, bridgeCz, group);

  // Stainless beverage fridge built into the connecting bridge facing the chef aisle (+X local)
  const fridgeZ = 4.95;
  box(0.12, 2.55, 1.9, darkIronMat, bridgeX1 - 0.04, y0 + 1.35, fridgeZ, group);
  box(0.06, 2.25, 1.66, MAT.glass, bridgeX1 + 0.01, y0 + 1.38, fridgeZ, group);
  box(0.12, 1.3, 0.06, steelMat, bridgeX1 + 0.07, y0 + 1.45, fridgeZ - 0.72, group);

  // 2) Connected Bar Peninsula leg (runs continuously from bridgeX0 = -7.75 to +4.8)
  const penX0 = bridgeX0;
  const penX1 = 4.8;
  const penLen = penX1 - penX0; // 12'-6" continuous bar top
  const penCx = (penX0 + penX1) / 2;

  // Recessed dark toe-kick base
  box(penLen - 0.2, 0.3, islBaseD - 0.2, darkIronMat, penCx, y0 + 0.15, islBaseCz, group);
  // Stucco peninsula body
  box(penLen, counterH - 0.44, islBaseD, baseMat, penCx, y0 + 0.3 + (counterH - 0.44) / 2, islBaseCz, group);
  // Honed granite cantilevered countertop (flush at north corner, overhangs south & guest side)
  box(penLen + 0.24, 0.16, islTopD, counterMat, penCx + 0.04, y0 + counterH - 0.08, islTopCz, group);

  // Decorative vertical teak slats along the guest-facing front of the peninsula
  const slatCount = 34;
  for (let i = 0; i < slatCount; i++) {
    const sx = penX0 + 0.25 + (i * (penLen - 0.5)) / (slatCount - 1);
    box(0.14, counterH - 0.48, 0.06, slatMat, sx, y0 + 0.3 + (counterH - 0.48) / 2, islBackZ + islBaseD + 0.02, group);
  }

  // Stainless storage doors on the chef-facing side of the peninsula (clear of north bridge)
  for (const dx of [-3.4, -0.5, 2.4]) {
    box(2.2, 2.05, 0.06, steelMat, dx, y0 + 1.4, islBackZ - 0.02, group);
    box(0.04, 2.05, 0.08, darkIronMat, dx, y0 + 1.4, islBackZ - 0.04, group);
  }

  // Subtle warm under-overhang LED strip along the bar side
  const barLed = new THREE.Mesh(
    new THREE.BoxGeometry(penLen - 0.4, 0.04, 0.06),
    new THREE.MeshBasicMaterial({ color: '#ffe3b0' }),
  );
  barLed.position.set(penCx, y0 + counterH - 0.18, islBackZ + islBaseD + 0.12);
  group.add(barLed);

  // 4 Counter-Height Bar Stools facing the parrilla (-Z local / +X world)
  function addBarStool(sx, sz) {
    const st = new THREE.Group();
    st.position.set(sx, y0, sz);
    const seatY = 2.05;
    // Slim matte-black steel legs
    for (const lx of [-0.62, 0.62]) {
      for (const lz of [-0.58, 0.58]) {
        box(0.07, seatY, 0.07, darkIronMat, lx, seatY / 2, lz, st);
      }
    }
    // Footrest crossbar
    box(1.28, 0.06, 0.06, darkIronMat, 0, 0.72, -0.58, st);
    box(1.28, 0.06, 0.06, darkIronMat, 0, 0.72, 0.58, st);
    box(0.06, 0.06, 1.2, darkIronMat, -0.62, 0.72, 0, st);
    box(0.06, 0.06, 1.2, darkIronMat, 0.62, 0.72, 0, st);

    // Seat frame + cushion
    box(1.38, 0.09, 1.32, darkIronMat, 0, seatY, 0, st);
    box(1.28, 0.16, 1.22, cushionMat, 0, seatY + 0.12, 0, st);

    // Low-profile teak & steel backrest on +Z (behind seated guest)
    box(1.38, 0.85, 0.09, darkIronMat, 0, seatY + 0.48, 0.6, st);
    box(1.22, 0.42, 0.12, teakMat, 0, seatY + 0.66, 0.54, st);
    group.add(st);
  }

  for (const sx of [-4.2, -1.6, 1.0, 3.6]) {
    addBarStool(sx, islBackZ + islTopD + 0.25);
  }

  /* ── BBQ & Argentine Asado Wall Art + Quincho Decor ───────────────────── */
  function makeArtCanvas(drawFn) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 360;
    const g = c.getContext('2d');
    drawFn(g, c.width, c.height);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  // 1) Large framed "ASADO ARGENTINO" beef-cuts poster on rear house wall (x = 18.2, z = 0)
  const asadoTex = makeArtCanvas((g, w, h) => {
    // Deep matte charcoal background
    g.fillStyle = '#1b1d20';
    g.fillRect(0, 0, w, h);
    // Warm cream double border
    g.strokeStyle = '#d9b98b';
    g.lineWidth = 4;
    g.strokeRect(18, 18, w - 36, h - 36);
    g.strokeStyle = 'rgba(217, 185, 139, 0.4)';
    g.lineWidth = 1.5;
    g.strokeRect(26, 26, w - 52, h - 52);

    // Header typography
    g.fillStyle = '#e7cfa6';
    g.font = 'bold 34px Georgia, serif';
    g.textAlign = 'center';
    g.fillText('ASADO ARGENTINO', w / 2, 74);
    g.fillStyle = '#c8723a';
    g.font = '600 13px sans-serif';
    g.fillText('PARRILLA  ·  FUEGO  ·  BRASAS', w / 2, 96);

    // Stylized bull silhouette in warm parchment/ivory
    g.save();
    g.translate(w / 2 - 115, 118);
    g.fillStyle = '#ebe3d5';
    g.beginPath();
    g.moveTo(28, 72);   // nose
    g.lineTo(44, 48);   // forehead
    g.lineTo(36, 30);   // horn tip
    g.lineTo(54, 42);   // crown
    g.lineTo(92, 34);   // shoulder hump
    g.lineTo(178, 38);  // back
    g.lineTo(208, 48);  // rump
    g.lineTo(216, 86);  // rear thigh
    g.lineTo(202, 136); // hind leg
    g.lineTo(188, 136);
    g.lineTo(192, 98);
    g.lineTo(164, 96);  // belly
    g.lineTo(106, 98);
    g.lineTo(96, 136);  // front leg
    g.lineTo(82, 136);
    g.lineTo(84, 94);
    g.lineTo(58, 90);   // brisket
    g.closePath();
    g.fill();

    // Dashed butcher-cut divider lines
    g.strokeStyle = '#1b1d20';
    g.lineWidth = 2;
    g.setLineDash([4, 4]);
    g.beginPath();
    g.moveTo(96, 36); g.lineTo(96, 96);
    g.moveTo(140, 38); g.lineTo(140, 96);
    g.moveTo(176, 40); g.lineTo(176, 96);
    g.moveTo(96, 68); g.lineTo(176, 68);
    g.stroke();
    g.setLineDash([]);
    g.restore();

    // Footer classic cuts list
    g.fillStyle = '#d9b98b';
    g.font = '600 13px sans-serif';
    g.fillText('COSTILLAR  ·  VACÍO  ·  ENTRAÑA  ·  BIFE DE CHORIZO', w / 2, h - 42);
  });

  // 2) "FUEGO & BRASAS" minimalist flame + crossed grill tools art (left of hood)
  const fuegoTex = makeArtCanvas((g, w, h) => {
    g.fillStyle = '#f3ece0';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#232629';
    g.lineWidth = 5;
    g.strokeRect(20, 20, w - 40, h - 40);

    // Stylized warm ember flame icon
    g.fillStyle = '#c4501a';
    g.beginPath();
    g.moveTo(w / 2, 62);
    g.bezierCurveTo(w / 2 + 56, 118, w / 2 + 64, 178, w / 2, 212);
    g.bezierCurveTo(w / 2 - 64, 178, w / 2 - 56, 118, w / 2, 62);
    g.fill();

    g.fillStyle = '#f2a43b';
    g.beginPath();
    g.moveTo(w / 2, 118);
    g.bezierCurveTo(w / 2 + 26, 148, w / 2 + 28, 182, w / 2, 204);
    g.bezierCurveTo(w / 2 - 28, 182, w / 2 - 26, 148, w / 2, 118);
    g.fill();

    // Grill grate bars below flame
    g.fillStyle = '#232629';
    for (let i = -3; i <= 3; i++) {
      g.fillRect(w / 2 + i * 22 - 4, 226, 8, 20);
    }
    g.fillRect(w / 2 - 84, 232, 168, 6);

    g.font = 'bold 28px Georgia, serif';
    g.textAlign = 'center';
    g.fillText('FUEGO & BRASAS', w / 2, 294);
    g.font = '600 12px sans-serif';
    g.fillStyle = '#6c6358';
    g.fillText('EL QUINCHO · LOT 329', w / 2, 318);
  });

  // 3) "EL QUINCHO · PARRILLA" dark emblem print (right of hood)
  const quinchoTex = makeArtCanvas((g, w, h) => {
    g.fillStyle = '#202428';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#d9b98b';
    g.lineWidth = 3;
    g.strokeRect(22, 22, w - 44, h - 44);

    // Circular crest
    g.beginPath();
    g.arc(w / 2, 152, 74, 0, Math.PI * 2);
    g.strokeStyle = '#d9b98b';
    g.lineWidth = 3;
    g.stroke();

    // Crossed BBQ skewers / fork & knife lines inside crest
    g.strokeStyle = '#e7cfa6';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(w / 2 - 40, 192); g.lineTo(w / 2 + 40, 112);
    g.moveTo(w / 2 + 40, 192); g.lineTo(w / 2 - 40, 112);
    g.stroke();

    // Small glowing ember accent at center
    g.fillStyle = '#d95b26';
    g.beginPath();
    g.arc(w / 2, 152, 12, 0, Math.PI * 2);
    g.fill();

    g.fillStyle = '#f0e6d6';
    g.font = 'bold 28px Georgia, serif';
    g.textAlign = 'center';
    g.fillText('EL QUINCHO', w / 2, 274);
    g.fillStyle = '#d9b98b';
    g.font = '600 13px sans-serif';
    g.fillText('BUEN PROVECHO · EST. 2026', w / 2, 304);
  });

  function addFramedArt(parent, tex, w, h, x, y, z) {
    const fg = new THREE.Group();
    fg.position.set(x, y, z);
    const frameT = 0.1;
    // Matte-black aluminum outer frame
    box(w + frameT * 2, frameT, 0.12, darkIronMat, 0, h / 2 + frameT / 2, 0.04, fg);
    box(w + frameT * 2, frameT, 0.12, darkIronMat, 0, -h / 2 - frameT / 2, 0.04, fg);
    box(frameT, h, 0.12, darkIronMat, -w / 2 - frameT / 2, 0, 0.04, fg);
    box(frameT, h, 0.12, darkIronMat, w / 2 + frameT / 2, 0, 0.04, fg);
    // Art canvas plane
    const artMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, metalness: 0.04 });
    const art = new THREE.Mesh(new THREE.PlaneGeometry(w, h), artMat);
    art.position.z = 0.06;
    fg.add(art);
    parent.add(fg);
  }

  // Mount large "ASADO ARGENTINO" artwork on rear house wood feature wall (left of 3-column window)
  const wallDecorGroup = new THREE.Group();
  scene.add(wallDecorGroup);
  addFramedArt(wallDecorGroup, asadoTex, 3.8, 2.65, 18.2, 5.5, 0.07);

  // Mount "FUEGO & BRASAS" art + stainless BBQ tool rail on house side of hood
  addFramedArt(group, fuegoTex, 2.35, 1.68, -4.75, 6.75, zBack + 0.02);
  // Stainless utensil bar with hanging tongs & spatula
  box(2.1, 0.07, 0.08, steelMat, -4.75, 5.45, zBack + 0.1, group);
  for (const tx of [-5.35, -4.75, -4.15]) {
    box(0.05, 0.85, 0.04, steelMat, tx, 5.0, zBack + 0.12, group);
    box(0.18, 0.22, 0.04, darkIronMat, tx, 4.55, zBack + 0.12, group);
  }

  // Mount "EL QUINCHO" art + floating teak shelf symmetrically on rear house wood feature wall (right of 3-column window)
  addFramedArt(wallDecorGroup, quinchoTex, 2.35, 1.68, 33.2, 6.2, 0.07);
  box(2.4, 0.12, 0.62, teakMat, 33.2, 4.82, 0.32, wallDecorGroup);
  const bottleMat = new THREE.MeshStandardMaterial({ color: '#1b3522', roughness: 0.22, metalness: 0.15 });
  const labelMat = new THREE.MeshStandardMaterial({ color: '#efe7d6', roughness: 0.8 });
  for (const bx of [32.45, 32.92]) {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.65, 14), bottleMat);
    body.position.set(bx, 5.2, 0.34);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.34, 12), bottleMat);
    neck.position.set(bx, 5.66, 0.34);
    const lbl = new THREE.Mesh(new THREE.CylinderGeometry(0.124, 0.124, 0.26, 14), labelMat);
    lbl.position.set(bx, 5.19, 0.34);
    wallDecorGroup.add(body, neck, lbl);
  }
  // Olive oil / chimichurri jar on shelf
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.42, 14), new THREE.MeshStandardMaterial({ color: '#6b7d3b', roughness: 0.3 }));
  jar.position.set(33.7, 5.09, 0.34);
  wallDecorGroup.add(jar);

  return { group };
}
