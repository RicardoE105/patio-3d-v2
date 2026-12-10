import * as THREE from 'three';

/**
 * Builds the extended covered lanai (wood tongue-and-groove ceiling, recessed
 * speakers & downlights, extended pavers + perimeter border, structural stucco
 * columns, low-slope roof) and animated motorized mosquito screens on all open bays.
 */
export function buildPatioExtension({
  scene,
  LANAI,
  HOUSE,
  EXT,
  MAT,
  box,
  canvasTexture,
  paverTexture,
  shingleTexture,
  rng,
  pickFloors,
  animations,
}) {
  const group = new THREE.Group();
  scene.add(group);

  // Warm tongue-and-groove cedar/walnut wood plank texture matching reference image
  function woodCeilingTexture(wFt, dFt) {
    return canvasTexture(512, 512, (g, w, h) => {
      const r = rng(309);
      g.fillStyle = '#7a5230';
      g.fillRect(0, 0, w, h);
      const planks = 12;
      const ph = h / planks;
      const tones = ['#855a34', '#7b522e', '#6f4826', '#8d6139', '#754d2b', '#805632'];
      for (let row = 0; row < planks; row++) {
        const y = row * ph;
        // Staggered butt joints along each plank row
        const jointX = Math.floor((0.2 + r() * 0.6) * w);
        const segs = [
          [0, jointX],
          [jointX, w - jointX],
        ];
        for (const [sx, sw] of segs) {
          g.fillStyle = tones[Math.floor(r() * tones.length)];
          g.fillRect(sx, y, sw, ph);
          // Fine horizontal wood grain streaks
          for (let s = 0; s < 14; s++) {
            const gy = y + 2 + r() * (ph - 4);
            g.fillStyle = r() > 0.5 ? 'rgba(42, 22, 8, 0.14)' : 'rgba(205, 155, 100, 0.09)';
            g.fillRect(sx, gy, sw, 1 + r() * 1.4);
          }
        }
        // Dark tongue-and-groove bevel seam between planks
        g.fillStyle = 'rgba(26, 14, 5, 0.72)';
        g.fillRect(0, y, w, 2.2);
        // Subtle vertical butt joint line
        g.fillStyle = 'rgba(26, 14, 5, 0.55)';
        g.fillRect(jointX, y, 1.8, ph);
      }
    }, wFt / 6, dFt / 6);
  }

  // Translucent dark-charcoal woven mosquito mesh texture
  function meshTexture(wFt, hFt) {
    return canvasTexture(128, 128, (g, w, h) => {
      g.fillStyle = 'rgba(22, 26, 30, 0.42)';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(12, 15, 18, 0.55)';
      g.lineWidth = 1;
      for (let i = 0; i < w; i += 4) {
        g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke();
        g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke();
      }
    }, wFt * 2.5, hFt * 2.5);
  }

  const extW = EXT.x1 - EXT.x0;
  const extD = EXT.z1 - EXT.z0;
  const slabH = LANAI.slabHeight;
  const ceilY = LANAI.ceilingHeight;
  const beamH = HOUSE.groundHeight - ceilY;

  /* ── Extended Paver Patio + 2 ft Open Border ──────────────────────────── */
  const padX0 = EXT.x0;
  const padX1 = EXT.x1 + EXT.paverBorder;
  const padZ0 = EXT.z0;
  const padZ1 = EXT.z1 + EXT.paverBorder;
  const padW = padX1 - padX0;
  const padD = padZ1 - padZ0;

  const extPaverMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.86,
    map: paverTexture(padW, padD),
  });
  const extFloor = new THREE.Mesh(new THREE.BoxGeometry(padW, slabH, padD), extPaverMat);
  extFloor.position.set((padX0 + padX1) / 2, slabH / 2, (padZ0 + padZ1) / 2);
  extFloor.receiveShadow = true;
  extFloor.castShadow = true;
  extFloor.userData.ground = true;
  extFloor.userData.zone = 'Extended Lanai Pavers';
  group.add(extFloor);
  pickFloors.push(extFloor);

  // Clean concrete coping / border trim around outer paver perimeter
  const edgeT = 0.28;
  box(padW + edgeT, 0.08, edgeT, MAT.concrete, (padX0 + padX1) / 2, 0.04, padZ1 + edgeT / 2, group);
  box(edgeT, 0.08, padD + edgeT, MAT.concrete, padX0 - edgeT / 2, 0.04, (padZ0 + padZ1) / 2, group);
  box(edgeT, 0.08, padD + edgeT, MAT.concrete, padX1 + edgeT / 2, 0.04, (padZ0 + padZ1) / 2, group);

  // Shallow step-down apron along the south edge into the backyard lawn
  box(10, 0.16, 1.2, MAT.concrete, (EXT.x0 + EXT.x1) / 2, 0.08, padZ1 + 0.72, group);

  /* ── Structural Stucco Columns ────────────────────────────────────────── */
  const col = LANAI.columnSize;
  const colH = HOUSE.groundHeight - slabH;
  // Perimeter columns along the outer south edge (z = EXT.z1) and right edge (x = EXT.x1)
  const columnCoords = [
    [EXT.x0 + col / 2, EXT.z1 - col / 2],              // front-left corner (x=5.5, z=15.5)
    [(EXT.x0 + EXT.x1) / 2, EXT.z1 - col / 2],         // front-center pier (x=21, z=15.5)
    [EXT.x1 - col / 2, EXT.z1 - col / 2],              // front-right corner (x=36.5, z=15.5)
    [EXT.x1 - col / 2, EXT.z0 + col / 2],              // right-wall junction (x=36.5, z=0.5)
  ];

  for (const [cx, cz] of columnCoords) {
    box(col, colH, col, MAT.stucco, cx, slabH + colH / 2, cz, group);
    box(col + 0.18, 0.36, col + 0.18, MAT.trim, cx, slabH + 0.18, cz, group);
    box(col + 0.16, 0.28, col + 0.16, MAT.trim, cx, ceilY - 0.14, cz, group);
  }

  /* ── Perimeter Overhead Stucco Beams ──────────────────────────────────── */
  const beamY = ceilY + beamH / 2;
  // South beam (x0 -> x1 at z = z1)
  box(extW, beamH, 0.9, MAT.stucco, (EXT.x0 + EXT.x1) / 2, beamY, EXT.z1 - 0.45, group);
  // Left beam (z0 -> z1 at x = x0)
  box(0.9, beamH, extD, MAT.stucco, EXT.x0 + 0.45, beamY, (EXT.z0 + EXT.z1) / 2, group);
  // Right beam (z0 -> z1 at x = x1)
  box(0.9, beamH, extD, MAT.stucco, EXT.x1 - 0.45, beamY, (EXT.z0 + EXT.z1) / 2, group);

  /* ── Right-Side Architectural Privacy Wall (Kitchen Backing) ──────────── */
  const wallD = extD - col * 2; // z = 1 -> 15 between the right corner columns
  const wallCz = (EXT.z0 + EXT.z1) / 2;
  const wallX = EXT.x1 - 0.45;
  box(0.76, colH, wallD, MAT.stucco, wallX, slabH + colH / 2, wallCz, group);
  // Subtle stucco baseboard along outer face
  box(0.84, 0.34, wallD, MAT.trim, wallX, slabH + 0.17, wallCz, group);

  /* ── Continuous Wood Tongue-and-Groove Ceiling (Original + Extension) ─── */
  const woodExtMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.72,
    map: woodCeilingTexture(extW, extD),
  });
  const extCeiling = new THREE.Mesh(new THREE.BoxGeometry(extW - 0.4, 0.18, extD - 0.4), woodExtMat);
  extCeiling.position.set((EXT.x0 + EXT.x1) / 2, ceilY + 0.09, (EXT.z0 + EXT.z1) / 2);
  extCeiling.receiveShadow = true;
  group.add(extCeiling);

  // Matching wood plank ceiling inside the original 10' x 12' covered lanai
  const origW = LANAI.x1 - LANAI.x0;
  const origD = LANAI.z1 - LANAI.z0;
  const woodOrigMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.72,
    map: woodCeilingTexture(origW, origD),
  });
  const origCeiling = new THREE.Mesh(new THREE.BoxGeometry(origW - 0.3, 0.14, origD - 0.3), woodOrigMat);
  origCeiling.position.set((LANAI.x0 + LANAI.x1) / 2, ceilY - 0.03, (LANAI.z0 + LANAI.z1) / 2);
  origCeiling.receiveShadow = true;
  group.add(origCeiling);

  /* ── Matching Wood Tongue-and-Groove Feature Wall Around 3-Column Window ─ */
  // Clads the rear house wall under the extended lanai (x = 15 -> 36.15, y = slabH -> ceilY)
  // with a clean cutout around the 9'-0" × 4'-10" 3-column window (x: 21.5..30.5, y: 3.0..7.8)
  function addWoodWallPanel(x0, x1, y0, y1) {
    const pw = x1 - x0;
    const ph = y1 - y0;
    const m = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.72,
      map: woodCeilingTexture(pw, ph),
    });
    const panel = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, 0.06), m);
    panel.position.set((x0 + x1) / 2, (y0 + y1) / 2, EXT.z0 + 0.03);
    panel.receiveShadow = true;
    group.add(panel);
  }
  const fwX0 = LANAI.x1;       // 15.0
  const fwX1 = EXT.x1 - 0.85;  // 36.15 (meets right privacy wall cleanly)
  const winX0 = 21.5;
  const winX1 = 30.5;
  const winY0 = 3.6;
  const winY1 = 7.9;
  // Left of window, right of window, below window, above window
  addWoodWallPanel(fwX0, winX0, slabH, ceilY);
  addWoodWallPanel(winX1, fwX1, slabH, ceilY);
  addWoodWallPanel(winX0, winX1, slabH, winY0);
  addWoodWallPanel(winX0, winX1, winY1, ceilY);

  /* ── Flush Ceiling Speakers (×4) & Recessed Warm LED Downlights ───────── */
  const speakerRingMat = new THREE.MeshStandardMaterial({ color: '#d8d9db', roughness: 0.45 });
  const speakerGrilleMat = new THREE.MeshStandardMaterial({ color: '#9ea2a6', roughness: 0.75, metalness: 0.2 });

  function addCeilingSpeaker(x, z) {
    const sg = new THREE.Group();
    const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.07, 28), speakerRingMat);
    bezel.position.set(x, ceilY - 0.035, z);
    const grille = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.08, 28), speakerGrilleMat);
    grille.position.set(x, ceilY - 0.04, z);
    sg.add(bezel, grille);
    group.add(sg);
  }

  // 4 flush architectural ceiling speakers spaced cleanly across the extended lanai
  const speakerPositions = [
    [11.5, 4.5],
    [30.5, 4.5],
    [11.5, 11.8],
    [30.5, 11.8],
  ];
  for (const [sx, sz] of speakerPositions) addCeilingSpeaker(sx, sz);

  // Recessed LED downlights
  const ledTrimMat = new THREE.MeshStandardMaterial({ color: '#2b2f33', roughness: 0.5 });
  const ledGlowMat = new THREE.MeshBasicMaterial({ color: '#fff4da' });
  const downlights = [
    [10, -6],
    [9.5, 3.2],
    [9.5, 12.8],
    [19.5, 3.2],
    [19.5, 12.8],
    [29.5, 3.2],
    [29.5, 12.8],
  ];
  for (const [lx, lz] of downlights) {
    const trim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 20), ledTrimMat);
    trim.position.set(lx, ceilY - 0.025, lz);
    const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 20), ledGlowMat);
    bulb.position.set(lx, ceilY - 0.03, lz);
    group.add(trim, bulb);
  }

  /* ── Warm Perimeter Cove Lighting Around Wood Ceiling ─────────────────── */
  const coveGroup = new THREE.Group();
  group.add(coveGroup);

  const coveLipMat = new THREE.MeshStandardMaterial({ color: '#d8d2c6', roughness: 0.8 });
  const coveGlowMat = new THREE.MeshBasicMaterial({ color: '#ffe5b4' });
  const coveY = ceilY - 0.14;
  const cX0 = EXT.x0 + 0.95;
  const cX1 = EXT.x1 - 0.95;
  const cZ0 = EXT.z0 + 0.22;
  const cZ1 = EXT.z1 - 0.95;
  const cW = cX1 - cX0;
  const cD = cZ1 - cZ0;
  const cCx = (cX0 + cX1) / 2;
  const cCz = (cZ0 + cZ1) / 2;

  // Architectural cove molding lip + recessed warm LED strip on all 4 inner edges
  // North edge (along rear house wall)
  box(cW, 0.16, 0.18, coveLipMat, cCx, coveY - 0.06, cZ0 + 0.09, coveGroup);
  box(cW - 0.1, 0.05, 0.08, coveGlowMat, cCx, coveY + 0.05, cZ0 + 0.04, coveGroup);
  // South edge (along rear perimeter beam)
  box(cW, 0.16, 0.18, coveLipMat, cCx, coveY - 0.06, cZ1 - 0.09, coveGroup);
  box(cW - 0.1, 0.05, 0.08, coveGlowMat, cCx, coveY + 0.05, cZ1 - 0.04, coveGroup);
  // West edge (left perimeter beam)
  box(0.18, 0.16, cD, coveLipMat, cX0 + 0.09, coveY - 0.06, cCz, coveGroup);
  box(0.08, 0.05, cD - 0.1, coveGlowMat, cX0 + 0.04, coveY + 0.05, cCz, coveGroup);
  // East edge (right privacy wall)
  box(0.18, 0.16, cD, coveLipMat, cX1 - 0.09, coveY - 0.06, cCz, coveGroup);
  box(0.08, 0.05, cD - 0.1, coveGlowMat, cX1 - 0.04, coveY + 0.05, cCz, coveGroup);

  // Soft warm ambient bounce lights tucked into the cove perimeter
  const coveLights = [];
  for (const [cx, cz] of [
    [13.0, cZ0 + 1.0],
    [27.0, cZ0 + 1.0],
    [13.0, cZ1 - 1.0],
    [27.0, cZ1 - 1.0],
  ]) {
    const pt = new THREE.PointLight('#ffdca8', 1.15, 18, 1.7);
    pt.position.set(cx, ceilY - 0.35, cz);
    coveGroup.add(pt);
    coveLights.push(pt);
  }

  /* ── Two Modern Matte-Black 3-Blade Ceiling Fans ──────────────────────── */
  const fanBodyMat = new THREE.MeshStandardMaterial({ color: '#1e2226', roughness: 0.42, metalness: 0.55 });
  const fanBladeMat = new THREE.MeshStandardMaterial({ color: '#272b30', roughness: 0.55, metalness: 0.35 });
  const fanLightMat = new THREE.MeshBasicMaterial({ color: '#fff2d6' });
  const fanRotors = [];

  function addCeilingFan(x, z, bladeRadius = 2.6) {
    const fg = new THREE.Group();
    fg.position.set(x, ceilY, z);

    // Ceiling canopy & downrod
    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.16, 20), fanBodyMat);
    canopy.position.y = -0.08;
    fg.add(canopy);

    const rodLen = 0.72;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, rodLen, 12), fanBodyMat);
    rod.position.y = -0.16 - rodLen / 2;
    fg.add(rod);

    const hubY = -0.16 - rodLen - 0.14;
    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.4, 0.28, 24), fanBodyMat);
    motor.position.y = hubY;
    fg.add(motor);

    // Integrated low-profile warm LED light kit
    const lightDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.3, 0.06, 20), fanLightMat);
    lightDisk.position.y = hubY - 0.15;
    fg.add(lightDisk);

    // Spinning 3-blade rotor
    const rotor = new THREE.Group();
    rotor.position.y = hubY + 0.02;
    const bladeLen = bladeRadius - 0.3;
    const bladeGeo = new THREE.BoxGeometry(bladeLen, 0.04, 0.46);
    for (let i = 0; i < 3; i++) {
      const arm = new THREE.Group();
      arm.rotation.y = (i * Math.PI * 2) / 3;
      const blade = new THREE.Mesh(bladeGeo, fanBladeMat);
      blade.position.set(0.32 + bladeLen / 2, 0, 0);
      blade.rotation.x = 0.16; // realistic blade pitch
      blade.castShadow = true;
      arm.add(blade);
      rotor.add(arm);
    }
    fg.add(rotor);
    group.add(fg);
    fanRotors.push(rotor);
  }

  // Fan 1: Left / Lounge zone (clears left beam & dining pendant), Fan 2: Centered above kitchen island
  addCeilingFan(9.0, 8.0, 2.2);
  addCeilingFan(27.8, 8.0, 2.4);

  let fansRunning = true;
  animations.push((dt) => {
    if (!fansRunning) return;
    for (const rotor of fanRotors) rotor.rotation.y += dt * 3.4;
  });

  /* ── Low-Slope Shed/Hip Roof Over Extension ───────────────────────────── */
  const extRoofGroup = new THREE.Group();
  group.add(extRoofGroup);

  const roofOver = 0.85;
  const rW = extW + roofOver * 2;
  const rD = extD + roofOver;
  // Fascia & soffit band at top of extension beams
  box(rW, 0.42, rD, MAT.soffit, (EXT.x0 + EXT.x1) / 2, HOUSE.groundHeight + 0.15, EXT.z0 + rD / 2, extRoofGroup);
  box(rW + 0.06, 0.46, 0.12, MAT.trim, (EXT.x0 + EXT.x1) / 2, HOUSE.groundHeight + 0.18, EXT.z1 + roofOver, extRoofGroup);

  // Sloped shingle roof deck rising cleanly against the house rear wall
  const roofSlopeH = 2.4;
  const slopeLen = Math.hypot(rD, roofSlopeH);
  const slopeAngle = Math.atan2(roofSlopeH, rD);
  const roofShingleMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.85,
    map: shingleTexture(rW, slopeLen),
  });
  const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(rW, 0.22, slopeLen), roofShingleMat);
  roofDeck.position.set((EXT.x0 + EXT.x1) / 2, HOUSE.groundHeight + 0.35 + roofSlopeH / 2, EXT.z0 + rD / 2);
  roofDeck.rotation.x = slopeAngle;
  roofDeck.castShadow = true;
  roofDeck.receiveShadow = true;
  extRoofGroup.add(roofDeck);

  // Side triangular gable-end infill panels so the sloped roof is enclosed cleanly
  const triShape = new THREE.Shape();
  triShape.moveTo(0, 0);
  triShape.lineTo(rD - 0.1, 0);
  triShape.lineTo(0, roofSlopeH);
  triShape.closePath();
  const triGeo = new THREE.ExtrudeGeometry(triShape, { depth: 0.35, bevelEnabled: false });
  triGeo.rotateY(-Math.PI / 2);
  for (const gx of [EXT.x0 + 0.35, EXT.x1]) {
    const gable = new THREE.Mesh(triGeo, MAT.stucco);
    gable.position.set(gx, HOUSE.groundHeight + 0.35, EXT.z0);
    gable.castShadow = true;
    gable.receiveShadow = true;
    extRoofGroup.add(gable);
  }

  /* ── Motorized Mosquito Screens (All Open Perimeter Bays) ─────────────── */
  const screensGroup = new THREE.Group();
  group.add(screensGroup);

  const housingMat = new THREE.MeshStandardMaterial({ color: '#2b3036', roughness: 0.42, metalness: 0.55 });
  const trackMat = new THREE.MeshStandardMaterial({ color: '#32373d', roughness: 0.45, metalness: 0.5 });
  const screenTopY = ceilY - 0.08;
  const maxDropH = screenTopY - slabH - 0.06;

  const bays = [
    // South-left bay (between x=5.5 and x=21 at z=15.5)
    { x0: EXT.x0 + col, z0: EXT.z1 - col / 2, x1: (EXT.x0 + EXT.x1) / 2 - col / 2, z1: EXT.z1 - col / 2 },
    // South-right bay (between x=21 and x=36.5 at z=15.5)
    { x0: (EXT.x0 + EXT.x1) / 2 + col / 2, z0: EXT.z1 - col / 2, x1: EXT.x1 - col, z1: EXT.z1 - col / 2 },
    // Left extension bay (x=5.5, z=0 -> 15)
    { x0: EXT.x0 + col / 2, z0: EXT.z0, x1: EXT.x0 + col / 2, z1: EXT.z1 - col },
    // Original lanai left open bay (x=5.5, z=-12 -> -1)
    { x0: LANAI.x0 + col / 2, z0: LANAI.z0 + 0.1, x1: LANAI.x0 + col / 2, z1: LANAI.z1 - col },
  ];

  const screenUnits = [];

  for (const bay of bays) {
    const dx = bay.x1 - bay.x0;
    const dz = bay.z1 - bay.z0;
    const span = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz); // local +Z runs along the bay
    const cx = (bay.x0 + bay.x1) / 2;
    const cz = (bay.z0 + bay.z1) / 2;

    const unit = new THREE.Group();
    unit.position.set(cx, 0, cz);
    unit.rotation.y = angle;

    // Overhead recessed cassette housing
    box(0.32, 0.34, span + 0.08, housingMat, 0, screenTopY + 0.14, 0, unit);

    // Slim vertical side guide tracks
    box(0.11, maxDropH, 0.09, trackMat, 0, slabH + maxDropH / 2, -span / 2 + 0.05, unit);
    box(0.11, maxDropH, 0.09, trackMat, 0, slabH + maxDropH / 2, span / 2 - 0.05, unit);

    // Translucent charcoal mesh sheet (pivot at top so scaling Y deploys downward)
    const meshMat = new THREE.MeshStandardMaterial({
      map: meshTexture(span, maxDropH),
      transparent: true,
      opacity: 0.72,
      roughness: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const sheetGeo = new THREE.PlaneGeometry(span - 0.12, 1);
    sheetGeo.rotateY(Math.PI / 2);
    sheetGeo.translate(0, -0.5, 0);
    const sheet = new THREE.Mesh(sheetGeo, meshMat);
    sheet.position.set(0, screenTopY, 0);
    unit.add(sheet);

    // Weighted bottom hem bar
    const hemBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, span - 0.1), housingMat);
    hemBar.position.set(0, screenTopY - 0.07, 0);
    unit.add(hemBar);

    screensGroup.add(unit);
    screenUnits.push({ sheet, hemBar });
  }

  let screenTarget = 0.88; // default lowered so user sees the mosquito screens right away
  let screenPos = screenTarget;

  function applyScreens(p) {
    const drop = Math.max(0.05, p * maxDropH);
    for (const u of screenUnits) {
      u.sheet.scale.y = drop;
      u.sheet.visible = p > 0.015;
      u.hemBar.position.y = screenTopY - drop;
    }
  }
  applyScreens(screenPos);

  animations.push((dt) => {
    if (Math.abs(screenTarget - screenPos) < 0.001) return;
    screenPos += (screenTarget - screenPos) * Math.min(1, dt * 4.5);
    applyScreens(screenPos);
  });

  return {
    group,
    extRoofGroup,
    screensGroup,
    coveGroup,
    setScreensLowered: (lowered) => {
      screenTarget = lowered ? 1.0 : 0.0;
    },
    setScreensVisible: (visible) => {
      screensGroup.visible = visible;
    },
    setFansRunning: (running) => {
      fansRunning = running;
    },
    setCoveLight: (on) => {
      coveGlowMat.color.set(on ? '#ffe5b4' : '#4a463f');
      for (const pt of coveLights) pt.visible = on;
    },
  };
}
