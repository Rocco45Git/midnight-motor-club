export function createCity(THREE, scene) {
  const GRID = 60;
  const ROAD = 14;
  const HALF_CITY = 300;
  const EXTENT = HALF_CITY + 12;
  const colliders = [];
  let seed = 0x51f15e;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const choose = (a) => a[Math.floor(rand() * a.length)];

  const mats = {};
  const material = (key, color, roughness = 0.88, metalness = 0) => {
    if (!mats[key]) mats[key] = new THREE.MeshStandardMaterial({ color, roughness, metalness });
    return mats[key];
  };
  const boxMat = new Map();
  const cylinderMat = new Map();
  const sphereMat = new Map();
  const coneMat = new Map();
  const queues = [boxMat, cylinderMat, sphereMat, coneMat];
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const unitCylinder = new THREE.CylinderGeometry(0.5, 0.5, 1, 8, 1);
  const unitSphere = new THREE.SphereGeometry(0.5, 8, 6);
  const unitCone = new THREE.ConeGeometry(0.5, 1, 8, 1);
  const geometries = [unitBox, unitCylinder, unitSphere, unitCone];
  const dummy = new THREE.Object3D();

  const add = (kind, mat, x, y, z, sx, sy, sz, ry = 0) => {
    const queue = queues[kind];
    let items = queue.get(mat);
    if (!items) queue.set(mat, items = []);
    items.push({ x, y, z, sx, sy, sz, ry });
  };
  const box = (x, y, z, sx, sy, sz, mat, ry = 0) => add(0, mat, x, y, z, sx, sy, sz, ry);
  const cyl = (x, y, z, sx, sy, sz, mat, ry = 0) => add(1, mat, x, y, z, sx, sy, sz, ry);
  const sphere = (x, y, z, sx, sy, sz, mat) => add(2, mat, x, y, z, sx, sy, sz);
  const cone = (x, y, z, sx, sy, sz, mat, ry = 0) => add(3, mat, x, y, z, sx, sy, sz, ry);

  const grass = material('ground', 0x4b594b);
  const asphalt = material('asphalt', 0x30363a, 0.98);
  const sidewalk = material('sidewalk', 0x8b8d88);
  const curb = material('curb', 0xb9b9ae);
  const laneWhite = material('laneWhite', 0xe5e2d6, 0.72);
  const laneYellow = material('laneYellow', 0xe9b83d, 0.7);
  const darkWindow = material('glass', 0x31515d, 0.28, 0.15);
  const windowLit = material('litGlass', 0xb7a875, 0.36, 0.08);
  const trim = material('trim', 0xd0c9b6);
  const roof = material('roof', 0x626461);
  const lampMetal = material('lampMetal', 0x30383a, 0.56, 0.35);
  const lampGlow = material('lampGlow', 0xffd78a, 0.38, 0.05);
  const bark = material('bark', 0x594636);
  const leafA = material('leafA', 0x3c6847);
  const leafB = material('leafB', 0x53794c);
  const planter = material('planter', 0x77796e);
  const benchWood = material('benchWood', 0x74563c);
  const bollardMat = material('bollard', 0xe1d6bb);
  const buildingWalls = [
    material('brickA', 0x9b6651), material('brickB', 0x725e56),
    material('concreteA', 0xb5b0a4), material('concreteB', 0x8e9895),
    material('ochre', 0xb28b5a), material('blueFacade', 0x667f89),
    material('cream', 0xc6b99e), material('redbrick', 0x86594b)
  ];
  const accentMats = [trim, material('darkTrim', 0x45494a), material('terracotta', 0x9d6650)];

  // A continuous public realm base; the street and sidewalk bands sit slightly above it.
  box(0, -0.22, 0, EXTENT * 2, 0.4, EXTENT * 2, grass);
  const roadY = 0.012;
  const sidewalkY = 0.03;
  const curbY = 0.075;
  for (let n = -5; n <= 5; n++) {
    const line = n * GRID;
    box(0, roadY, line, EXTENT * 2, 0.035, ROAD, asphalt);
    box(line, roadY, 0, ROAD, 0.035, EXTENT * 2, asphalt);
    for (const side of [-1, 1]) {
      const edge = line + side * (ROAD / 2 + 1.7);
      box(0, sidewalkY, edge, EXTENT * 2, 0.08, 3.4, sidewalk);
      box(edge, sidewalkY, 0, 3.4, 0.08, EXTENT * 2, sidewalk);
      const curbEdge = line + side * (ROAD / 2 + 0.18);
      box(0, curbY, curbEdge, EXTENT * 2, 0.18, 0.36, curb);
      box(curbEdge, curbY, 0, 0.36, 0.18, EXTENT * 2, curb);
    }
  }

  // Dashed lane dividers and compact zebra crossings at each intersection.
  for (let n = -5; n <= 5; n++) {
    const street = n * GRID;
    for (let x = -294; x <= 294; x += 12) {
      box(x, 0.038, street, 4.4, 0.018, 0.16, laneYellow);
      for (const lane of [-3.45, 3.45]) box(x, 0.039, street + lane, 4.4, 0.018, 0.12, laneWhite);
    }
    for (let z = -294; z <= 294; z += 12) {
      box(street, 0.038, z, 0.16, 0.018, 4.4, laneYellow);
      for (const lane of [-3.45, 3.45]) box(street + lane, 0.039, z, 0.12, 0.018, 4.4, laneWhite);
    }
  }
  for (let ix = -5; ix <= 5; ix++) {
    for (let iz = -5; iz <= 5; iz++) {
      const x = ix * GRID, z = iz * GRID;
      for (const side of [-1, 1]) {
        for (let i = -3; i <= 3; i++) {
          box(x + side * (ROAD / 2 + 1.0), 0.042, z + i * 0.8, 0.48, 0.018, 0.5, laneWhite);
          box(x + i * 0.8, 0.042, z + side * (ROAD / 2 + 1.0), 0.5, 0.018, 0.48, laneWhite);
        }
      }
    }
  }

  // Walkable block interiors, varied low/mid-rise buildings, and planted corners.
  const floorsToHeight = (floors) => floors * 3.05;
  function buildBuilding(cx, cz, width, depth, height, style) {
    const wall = buildingWalls[style % buildingWalls.length];
    const accent = accentMats[style % accentMats.length];
    const floors = Math.max(2, Math.round(height / 3.05));
    const actualH = floorsToHeight(floors);
    const baseY = actualH / 2 + 0.12;
    box(cx, baseY, cz, width, actualH, depth, wall);
    // A shallow base plinth and upper cornice give each simple mass a finished silhouette.
    box(cx, 0.48, cz, width + 0.16, 0.62, depth + 0.16, accent);
    box(cx, actualH + 0.26, cz, width + 0.48, 0.42, depth + 0.48, accent);
    box(cx, actualH + 0.52, cz, width + 0.22, 0.1, depth + 0.22, roof);
    const cols = Math.max(3, Math.floor(width / 2.45));
    const rows = Math.max(1, floors - 1);
    const winW = Math.min(1.3, (width - 1.3) / cols * 0.62);
    const winH = 1.18;
    const wx0 = cx - width / 2 + width / (cols + 1);
    const wxStep = width / (cols + 1);
    const frontZ = cz + depth / 2 + 0.065;
    const backZ = cz - depth / 2 - 0.065;
    const sideCols = Math.max(2, Math.floor(depth / 2.7));
    const sideStep = depth / (sideCols + 1);
    const sideW = Math.min(1.18, sideStep * 0.6);
    const sideXFront = cx + width / 2 + 0.065;
    const sideXBack = cx - width / 2 - 0.065;
    for (let r = 0; r < rows; r++) {
      const wy = 3.05 + r * 3.05 + 0.22;
      for (let c = 0; c < cols; c++) {
        const wx = wx0 + c * wxStep;
        const glass = rand() < 0.17 ? windowLit : darkWindow;
        for (const wz of [frontZ, backZ]) {
          box(wx, wy, wz, winW, winH, 0.105, glass);
          box(wx, wy + 0.69, wz, winW + 0.1, 0.08, 0.15, trim);
        }
      }
      for (let c = 0; c < sideCols; c++) {
        const wz = cz - depth / 2 + sideStep * (c + 1);
        const glass = rand() < 0.17 ? windowLit : darkWindow;
        for (const sx of [sideXFront, sideXBack]) box(sx, wy, wz, 0.105, winH, sideW, glass);
      }
    }
    // Shopfronts, door, and a subtle sign band at street level.
    const groundZ = frontZ + 0.018;
    const shopCols = Math.max(2, Math.floor(width / 3.2));
    const shopStep = width / shopCols;
    for (let c = 0; c < shopCols; c++) {
      const px = cx - width / 2 + shopStep * (c + 0.5);
      if (c === Math.floor(shopCols / 2)) {
        box(px, 1.42, groundZ, 0.82, 2.55, 0.12, accent);
        box(px, 1.55, groundZ + 0.07, 0.55, 2.16, 0.035, darkWindow);
      } else {
        box(px, 1.5, groundZ, shopStep * 0.7, 2.28, 0.11, darkWindow);
      }
    }
    box(cx, 3.02, groundZ + 0.02, width * 0.72, 0.3, 0.12, accent);
    // Roof plant and a few restrained service boxes.
    const equipmentCount = 1 + Math.floor(rand() * 3);
    for (let i = 0; i < equipmentCount; i++) {
      const ex = cx + (rand() - 0.5) * width * 0.48;
      const ez = cz + (rand() - 0.5) * depth * 0.48;
      box(ex, actualH + 0.95, ez, 1.3 + rand() * 0.9, 0.8, 1.1 + rand() * 0.6, lampMetal);
    }
    colliders.push({ minX: cx - width / 2 - 0.15, maxX: cx + width / 2 + 0.15, minZ: cz - depth / 2 - 0.15, maxZ: cz + depth / 2 + 0.15 });
  }

  for (let ix = -5; ix < 5; ix++) {
    for (let iz = -5; iz < 5; iz++) {
      const cellX = (ix + 0.5) * GRID;
      const cellZ = (iz + 0.5) * GRID;
      // Four modest courtyard trees occupy the block corners, well clear of roads.
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const tx = cellX + sx * 16.3, tz = cellZ + sz * 16.3;
        box(tx, 0.12, tz, 2.7, 0.24, 2.7, planter);
        cyl(tx, 1.45, tz, 0.42, 2.6, 0.42, bark);
        sphere(tx, 3.35, tz, 4.5, 4.8, 4.5, rand() < 0.5 ? leafA : leafB);
        sphere(tx - 0.7, 3.0, tz + 0.25, 2.8, 3.2, 2.8, leafA);
      }
      const count = rand() < 0.22 ? 1 : (rand() < 0.72 ? 2 : 3);
      const plots = count === 1 ? [[0, 0, 25, 26]]
        : count === 2 ? [[-9.1, 0, 16.2, 27], [9.1, 0, 16.2, 27]]
        : [[-9.2, -9.2, 16.1, 16.1], [9.2, -9.2, 16.1, 16.1], [-9.2, 9.2, 16.1, 16.1]];
      for (const [ox, oz, w, d] of plots) {
        const width = w * (0.91 + rand() * 0.08);
        const depth = d * (0.91 + rand() * 0.08);
        const levels = 2 + Math.floor(rand() * 10);
        const height = levels * 3.05;
        buildBuilding(cellX + ox, cellZ + oz, width, depth, height, Math.floor(rand() * buildingWalls.length));
      }
      // Benches and paired bollards add human scale to the small shared courtyards.
      if (rand() < 0.42) {
        const bx = cellX + (rand() - 0.5) * 17;
        const bz = cellZ + (rand() - 0.5) * 17;
        box(bx, 0.62, bz, 2.1, 0.16, 0.55, benchWood);
        box(bx, 0.91, bz - 0.2, 2.0, 0.48, 0.12, benchWood);
        for (const ox of [-1.0, 1.0]) cyl(bx + ox, 0.31, bz, 0.12, 0.62, 0.12, lampMetal);
      }
    }
  }

  // Street lamps use shared low-poly instances and sit on sidewalks, never in traffic lanes.
  for (let n = -5; n <= 5; n++) {
    const line = n * GRID;
    for (let p = -270; p <= 270; p += 30) {
      for (const side of [-1, 1]) {
        const offset = ROAD / 2 + 2.5;
        const x = p, z = line + side * offset;
        box(x, 0.28, z, 0.6, 0.22, 0.6, curb);
        cyl(x, 3.15, z, 0.16, 5.8, 0.16, lampMetal);
        box(x + 0.62, 5.85, z, 1.3, 0.14, 0.14, lampMetal);
        box(x + 1.15, 5.7, z, 0.58, 0.22, 0.38, lampGlow);
        const vx = line + side * offset, vz = p;
        box(vx, 0.28, vz, 0.6, 0.22, 0.6, curb);
        cyl(vx, 3.15, vz, 0.16, 5.8, 0.16, lampMetal);
        box(vx, 5.85, vz + 0.62, 0.14, 0.14, 1.3, lampMetal);
        box(vx, 5.7, vz + 1.15, 0.38, 0.22, 0.58, lampGlow);
      }
    }
  }

  // A few low bollards at block entrances and planted bed edges.
  for (let ix = -5; ix < 5; ix++) {
    for (let iz = -5; iz < 5; iz++) {
      const cx = (ix + 0.5) * GRID, cz = (iz + 0.5) * GRID;
      for (const side of [-1, 1]) {
        const bx = cx + side * 15.4;
        cyl(bx, 0.48, cz, 0.22, 0.9, 0.22, bollardMat);
        cyl(cx, 0.48, cz + side * 15.4, 0.22, 0.9, 0.22, bollardMat);
      }
    }
  }

  // Batch everything into a small set of instanced draws per material and primitive.
  for (let kind = 0; kind < queues.length; kind++) {
    const geometry = geometries[kind];
    for (const [mat, transforms] of queues[kind]) {
      const mesh = new THREE.InstancedMesh(geometry, mat, transforms.length);
      mesh.name = `city-${kind}-${mat.name || 'material'}`;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      for (let i = 0; i < transforms.length; i++) {
        const t = transforms[i];
        dummy.position.set(t.x, t.y, t.z);
        dummy.rotation.set(0, t.ry, 0);
        dummy.scale.set(t.sx, t.sy, t.sz);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      scene.add(mesh);
    }
  }

  return { colliders, spawn: { x: 0, z: 0 }, groundY: 0 };
}
