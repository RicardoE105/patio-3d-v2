import * as THREE from 'three';

/**
 * Builds the outdoor dining area (8-seat teak dining table, cushioned chairs,
 * woven outdoor rug, two hanging pendant lights, and corner architectural planters)
 * centered under the extended covered lanai.
 */
export function buildDiningArea({
  scene,
  LANAI,
  EXT,
  box,
  canvasTexture,
  rng,
}) {
  const group = new THREE.Group();
  scene.add(group);

  const y0 = LANAI.slabHeight;
  const cx = 15.2; // centered cleanly in left-center zone with generous aisle to kitchen island
  const cz = 8.0;  // centered front-to-back under the 16'-deep extension

  // Woven outdoor rug texture
  function rugTexture() {
    return canvasTexture(256, 256, (g, w, h) => {
      const r = rng(515);
      g.fillStyle = '#c9c0b1';
      g.fillRect(0, 0, w, h);
      // Border frame
      g.strokeStyle = '#7b7468';
      g.lineWidth = 14;
      g.strokeRect(14, 14, w - 28, h - 28);
      // Subtle geometric weave
      for (let y = 24; y < h - 24; y += 8) {
        g.fillStyle = y % 16 === 0 ? 'rgba(90, 82, 70, 0.14)' : 'rgba(255, 255, 255, 0.12)';
        g.fillRect(24, y, w - 48, 3);
      }
      for (let i = 0; i < 1500; i++) {
        g.fillStyle = r() > 0.5 ? 'rgba(60,55,48,0.08)' : 'rgba(255,255,255,0.08)';
        g.fillRect(r() * w, r() * h, 2, 2);
      }
    }, 1, 1);
  }

  const teakMat = new THREE.MeshStandardMaterial({ color: '#8f6239', roughness: 0.72 });
  const frameMat = new THREE.MeshStandardMaterial({ color: '#2b3036', roughness: 0.45, metalness: 0.55 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: '#eae4d8', roughness: 0.88 });
  const rugMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, map: rugTexture() });
  const planterMat = new THREE.MeshStandardMaterial({ color: '#3b4045', roughness: 0.78 });
  const soilMat = new THREE.MeshStandardMaterial({ color: '#3b2d21', roughness: 0.96 });
  const foliageMat = new THREE.MeshStandardMaterial({ color: '#3d6e35', roughness: 0.82 });
  const foliageLightMat = new THREE.MeshStandardMaterial({ color: '#538a42', roughness: 0.8 });

  /* ── Woven Outdoor Area Rug (12' × 8.5') ──────────────────────────────── */
  box(12.2, 0.04, 8.6, rugMat, cx, y0 + 0.02, cz, group);

  /* ── 8-Seat Teak & Black-Steel Dining Table (8.5' × 3.8') ─────────────── */
  const tW = 8.5;
  const tD = 3.8;
  const tH = 2.55;
  // Slatted teak tabletop
  box(tW, 0.14, tD, teakMat, cx, y0 + tH, cz, group);
  // Steel apron & architectural sled legs
  box(tW - 0.8, 0.14, tD - 0.6, frameMat, cx, y0 + tH - 0.14, cz, group);
  for (const lx of [cx - tW / 2 + 0.75, cx + tW / 2 - 0.75]) {
    box(0.18, tH - 0.14, 0.18, frameMat, lx, y0 + (tH - 0.14) / 2, cz - tD / 2 + 0.45, group);
    box(0.18, tH - 0.14, 0.18, frameMat, lx, y0 + (tH - 0.14) / 2, cz + tD / 2 - 0.45, group);
    box(0.18, 0.14, tD - 0.72, frameMat, lx, y0 + 0.25, cz, group);
  }

  // Table centerpiece bowl
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.42, 0.24, 20), planterMat);
  bowl.position.set(cx, y0 + tH + 0.19, cz);
  bowl.castShadow = true;
  group.add(bowl);

  /* ── 8 Dining Chairs (3 per long side + 1 on each end) ────────────────── */
  function addChair(x, z, rotY) {
    const ch = new THREE.Group();
    ch.position.set(x, y0, z);
    ch.rotation.y = rotY;
    const seatY = 1.5;
    // Legs
    for (const lx of [-0.75, 0.75]) {
      for (const lz of [-0.75, 0.75]) {
        box(0.09, seatY, 0.09, frameMat, lx, seatY / 2, lz, ch);
      }
    }
    // Seat frame + cushion
    box(1.62, 0.1, 1.62, frameMat, 0, seatY, 0, ch);
    box(1.52, 0.18, 1.52, cushionMat, 0, seatY + 0.14, 0, ch);
    // Backrest + armrests
    box(1.62, 1.25, 0.12, frameMat, 0, seatY + 0.68, -0.75, ch);
    box(1.42, 0.92, 0.18, cushionMat, 0, seatY + 0.66, -0.62, ch);
    box(0.1, 0.09, 1.55, teakMat, -0.78, seatY + 0.65, 0, ch);
    box(0.1, 0.09, 1.55, teakMat, 0.78, seatY + 0.65, 0, ch);
    group.add(ch);
  }

  // 3 chairs along north side (facing +Z toward table)
  for (const dx of [-2.8, 0, 2.8]) addChair(cx + dx, cz - tD / 2 - 0.85, 0);
  // 3 chairs along south side (facing -Z toward table)
  for (const dx of [-2.8, 0, 2.8]) addChair(cx + dx, cz + tD / 2 + 0.85, Math.PI);
  // End chairs
  addChair(cx - tW / 2 - 0.9, cz, Math.PI / 2);
  addChair(cx + tW / 2 + 0.9, cz, -Math.PI / 2);

  /* ── Architectural Corner Planters Framing the Lanai ──────────────────── */
  function addPlanter(x, z, size = 1.6, height = 1.9) {
    const pg = new THREE.Group();
    pg.position.set(x, y0, z);
    box(size, height, size, planterMat, 0, height / 2, 0, pg);
    box(size - 0.18, 0.12, size - 0.18, soilMat, 0, height - 0.02, 0, pg);
    // Layered tropical palm / shrub fronds
    const puffs = [
      [0, height + 0.75, 0, 0.65, foliageMat],
      [-0.35, height + 0.55, 0.25, 0.48, foliageLightMat],
      [0.35, height + 0.6, -0.22, 0.5, foliageMat],
      [0.12, height + 1.15, 0.12, 0.45, foliageLightMat],
      [-0.25, height + 0.95, -0.25, 0.42, foliageMat],
    ];
    for (const [fx, fy, fz, rad, fmat] of puffs) {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 1), fmat);
      m.position.set(fx, fy, fz);
      m.castShadow = true;
      pg.add(m);
    }
    group.add(pg);
  }

  // Place planters cleanly near the outer south columns (never blocking walkways or kitchen entry)
  addPlanter(EXT.x0 + 2.0, EXT.z1 - 2.0, 1.6, 1.85);
  addPlanter((EXT.x0 + EXT.x1) / 2, EXT.z1 - 1.9, 1.5, 1.75);

  return { group };
}
