import * as THREE from 'three';

/**
 * Builds a clean, open-walkway Sitting Nook inside the original 10' × 12' covered lanai
 * (x = 5 -> 15, z = -12 -> 0).
 *
 * Keeps a wide ~5.7' straight-through walkway completely clear from the sliding
 * glass door (left panel opens at x = 6.75..10.0) out to the patio, while tucking
 * two compact swivel lounge chairs and a round side table neatly along the solid
 * right house wall (x = 12.2..14.8).
 */
export function buildLoungeArea({
  scene,
  LANAI,
  box,
  canvasTexture,
  rng,
}) {
  const group = new THREE.Group();
  scene.add(group);

  const y0 = LANAI.slabHeight;
  const wallX = LANAI.x1; // 15.0

  // Woven outdoor runner rug texture
  function runnerTexture() {
    return canvasTexture(256, 512, (g, w, h) => {
      const r = rng(618);
      g.fillStyle = '#cfc7b9';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#7e7669';
      g.lineWidth = 12;
      g.strokeRect(14, 14, w - 28, h - 28);
      for (let y = 26; y < h - 26; y += 10) {
        g.fillStyle = y % 20 === 0 ? 'rgba(85, 78, 68, 0.14)' : 'rgba(255, 255, 255, 0.12)';
        g.fillRect(24, y, w - 48, 3);
      }
      for (let i = 0; i < 1600; i++) {
        g.fillStyle = r() > 0.5 ? 'rgba(55,50,45,0.08)' : 'rgba(255,255,255,0.08)';
        g.fillRect(r() * w, r() * h, 2, 2);
      }
    }, 1, 1);
  }

  // Subtle botanical/architectural wall art for above the side table
  function wallArtTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 360;
    const g = c.getContext('2d');
    g.fillStyle = '#f2ece1';
    g.fillRect(0, 0, 256, 360);
    g.strokeStyle = '#c8bfb0';
    g.lineWidth = 2;
    g.strokeRect(18, 18, 220, 324);

    // Warm abstract terracotta arch & botanical leaf silhouette
    g.fillStyle = '#c46c43';
    g.beginPath();
    g.arc(128, 155, 58, Math.PI, 0);
    g.lineTo(186, 265);
    g.lineTo(70, 265);
    g.closePath();
    g.fill();

    g.strokeStyle = '#25292d';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(128, 275);
    g.quadraticCurveTo(124, 190, 142, 108);
    g.stroke();

    for (const [lx, ly, ang] of [
      [112, 215, -0.7], [146, 198, 0.65], [116, 168, -0.6], [148, 152, 0.6],
    ]) {
      g.save();
      g.translate(lx, ly);
      g.rotate(ang);
      g.fillStyle = '#25292d';
      g.beginPath();
      g.ellipse(0, 0, 18, 7, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const frameMat = new THREE.MeshStandardMaterial({ color: '#24282d', roughness: 0.45, metalness: 0.55 });
  const teakMat = new THREE.MeshStandardMaterial({ color: '#8f6239', roughness: 0.72 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: '#ece6da', roughness: 0.9 });
  const pillowTerraMat = new THREE.MeshStandardMaterial({ color: '#b55633', roughness: 0.88 });
  const pillowOliveMat = new THREE.MeshStandardMaterial({ color: '#5b6c4f', roughness: 0.88 });
  const runnerMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, map: runnerTexture() });
  const stoneTopMat = new THREE.MeshStandardMaterial({ color: '#dcd5c7', roughness: 0.65 });
  const sconceGlowMat = new THREE.MeshBasicMaterial({ color: '#ffe5b8' });

  /* ── Open Walkway Runner Rug Guiding Guests from Slider to Patio ──────── */
  box(3.8, 0.035, 9.2, runnerMat, 8.6, y0 + 0.018, -5.8, group);

  /* ── Two Compact Swivel Lounge Chairs Along Right Wall (x = 13.4) ─────── */
  function addSwivelChair(cx, cz, rotY, pillowMat) {
    const ch = new THREE.Group();
    ch.position.set(cx, y0, cz);
    ch.rotation.y = rotY; // local +Z faces forward

    // Circular matte-black swivel pedestal base
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.94, 0.14, 24), frameMat);
    base.position.y = 0.07;
    base.castShadow = true;
    ch.add(base);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.72, 16), frameMat);
    stem.position.y = 0.5;
    ch.add(stem);

    const seatY = 0.96;
    const w = 2.35;
    const d = 2.25;

    // Teak & steel seat platform
    box(w, 0.14, d, frameMat, 0, seatY, 0, ch);
    // Wrap-around backrest & slim side armrests
    box(w, 1.48, 0.18, frameMat, 0, seatY + 0.74, -d / 2 + 0.09, ch);
    box(0.16, 0.95, d, frameMat, -w / 2 + 0.08, seatY + 0.48, 0, ch);
    box(0.16, 0.95, d, frameMat, w / 2 - 0.08, seatY + 0.48, 0, ch);
    // Warm teak arm caps & back slats
    box(0.22, 0.09, d - 0.08, teakMat, -w / 2 + 0.08, seatY + 0.98, 0, ch);
    box(0.22, 0.09, d - 0.08, teakMat, w / 2 - 0.08, seatY + 0.98, 0, ch);

    // Deep seat cushion & angled back cushion
    box(w - 0.34, 0.42, d - 0.24, cushionMat, 0, seatY + 0.28, 0.04, ch);
    const back = box(w - 0.38, 1.05, 0.38, cushionMat, 0, seatY + 0.92, -d / 2 + 0.42, ch);
    back.rotation.x = 0.15;

    // Accent lumbar pillow
    const pillow = box(1.15, 0.52, 0.22, pillowMat, 0, seatY + 0.76, -d / 2 + 0.72, ch);
    pillow.rotation.x = 0.2;

    group.add(ch);
  }

  // Chair 1 (house side) & Chair 2 (patio side), gently angled toward each other & the yard
  addSwivelChair(13.35, -8.1, -Math.PI * 0.42, pillowTerraMat);
  addSwivelChair(13.35, -2.9, -Math.PI * 0.58, pillowOliveMat);

  /* ── Small Round Travertine & Teak Side Table Between Chairs ──────────── */
  const tblX = 13.75;
  const tblZ = -5.5;
  const tblH = 1.65;
  const tblBase = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, tblH - 0.1, 20), teakMat);
  tblBase.position.set(tblX, y0 + (tblH - 0.1) / 2, tblZ);
  tblBase.castShadow = true;
  group.add(tblBase);
  const tblTop = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.1, 24), stoneTopMat);
  tblTop.position.set(tblX, y0 + tblH - 0.05, tblZ);
  tblTop.castShadow = true;
  group.add(tblTop);

  // Argentine thermos & mate gourd on the side table
  const thermos = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.13, 0.78, 14),
    new THREE.MeshStandardMaterial({ color: '#2b5239', roughness: 0.35, metalness: 0.45 }),
  );
  thermos.position.set(tblX - 0.18, y0 + tblH + 0.39, tblZ - 0.12);
  group.add(thermos);
  const mate = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 14, 12),
    new THREE.MeshStandardMaterial({ color: '#6e4226', roughness: 0.7 }),
  );
  mate.position.set(tblX + 0.2, y0 + tblH + 0.12, tblZ + 0.16);
  group.add(mate);

  /* ── Right Wall Accent: Framed Art + Two Warm Up/Down Wall Sconces ────── */
  const artW = 2.0;
  const artH = 2.8;
  const artY = y0 + 5.15;
  const artG = new THREE.Group();
  artG.position.set(wallX - 0.04, artY, tblZ);
  artG.rotation.y = -Math.PI / 2;
  const ft = 0.09;
  box(artW + ft * 2, ft, 0.1, frameMat, 0, artH / 2 + ft / 2, 0.03, artG);
  box(artW + ft * 2, ft, 0.1, frameMat, 0, -artH / 2 - ft / 2, 0.03, artG);
  box(ft, artH, 0.1, frameMat, -artW / 2 - ft / 2, 0, 0.03, artG);
  box(ft, artH, 0.1, frameMat, artW / 2 + ft / 2, 0, 0.03, artG);
  const artMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(artW, artH),
    new THREE.MeshStandardMaterial({ map: wallArtTexture(), roughness: 0.48 }),
  );
  artMesh.position.z = 0.05;
  artG.add(artMesh);
  group.add(artG);

  for (const sz of [tblZ - 2.4, tblZ + 2.4]) {
    box(0.26, 0.92, 0.32, frameMat, wallX - 0.13, artY, sz, group);
    box(0.2, 0.06, 0.24, sconceGlowMat, wallX - 0.13, artY + 0.46, sz, group);
    box(0.2, 0.06, 0.24, sconceGlowMat, wallX - 0.13, artY - 0.46, sz, group);
  }
  const nookLight = new THREE.PointLight('#ffdfad', 1.15, 14, 1.6);
  nookLight.position.set(wallX - 1.2, artY, tblZ);
  group.add(nookLight);

  /* ── Tall Corner Planter Tucked Beside Fixed Slider Panel ─────────────── */
  const pX = 14.0;
  const pZ = -10.85;
  const planterMat = new THREE.MeshStandardMaterial({ color: '#3b4045', roughness: 0.78 });
  const foliageMat = new THREE.MeshStandardMaterial({ color: '#3d6e35', roughness: 0.82 });
  const foliageLightMat = new THREE.MeshStandardMaterial({ color: '#538a42', roughness: 0.8 });
  box(1.3, 1.95, 1.3, planterMat, pX, y0 + 0.975, pZ, group);
  for (const [fx, fy, fz, rad, fmat] of [
    [0, 2.7, 0, 0.55, foliageMat],
    [-0.25, 2.5, 0.2, 0.42, foliageLightMat],
    [0.25, 2.55, -0.18, 0.43, foliageMat],
    [0.08, 3.1, 0.06, 0.38, foliageLightMat],
  ]) {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 1), fmat);
    m.position.set(pX + fx, y0 + fy, pZ + fz);
    m.castShadow = true;
    group.add(m);
  }

  return { group };
}
