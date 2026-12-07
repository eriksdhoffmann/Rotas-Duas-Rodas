/**
 * Motor 3D GLB/SHP + Motocicleta Animada (Estilo Kibiji) — Rotas Duas Rodas SC
 * Usa Three.js (r147 local) + GLTFLoader + OrbitControls.
 *
 * Modos reais:
 *  1. "state-glb" (sc-estado):
 *     - Terreno 3D real do Estado de Santa Catarina (assets/modelos/sc_terreno.glb)
 *     - Contornos SHP das 15 Regiões Turísticas + divisas municipais (apenas linhas, sem polígonos)
 *     - Pequena motocicleta ilustrativa percorrendo os 7 Monumentos Rota Biker + Serras
 *     - Rastro luminoso progressivo estilo Qgis2threejs Kibiji + marcadores 3D clicáveis
 *  2. "serra-2glb" (corvo-branco e rio-do-rastro):
 *     - Costura 2 GLBs municipais reais com ortofoto e altimetria (ex.: Grão-Pará + Urubici; Lauro Müller + Bom Jardim)
 *     - Traçado OSRM real raycastado direto sobre a superfície dos 2 GLBs
 *     - Rastro progressivo + motinha animada + pinos 360° e carimbo de passaporte
 *  3. "serra-procedural" (dona-francisca):
 *     - Relevo esculpido seguindo o traçado OSRM real da SC-418 na Serra do Mar
 */
window.TerrainMoto3D = (function () {
  const SC_WORLD_SCALE = 80;
  const SERRA_ZOOM = 2.65;
  const DOWN_DIR = new THREE.Vector3(0, -1, 0);

  let container, renderer, scene, camera, controls;
  let markersLayer;
  let routeGroup = null;
  let motoGroup = null;
  let frontWheel = null;
  let rearWheel = null;
  let growingTrailGeom = null;
  let growingTrailMaxVerts = 0;

  let currentRoute = null;
  let currentCurve = null;
  let currentCurvePoints = [];
  let currentAltRange = [100, 1450];
  let isOverview = false;
  let loadToken = 0;

  // Cache de GLBs carregados para troca instantânea entre rotas
  const glbCache = new Map();
  let gltfLoader = null;

  // Estado da pilotagem
  let progress = 0.04;
  let playing = true;
  let speedMultiplier = 1.0;
  let cameraMode = "chase"; // "chase" | "rider" | "orbit"
  let currentLean = 0;
  let smoothYaw = null;
  let smoothPitch = 0;
  let currentSpeedKmh = 52;
  let lastNotifiedStopId = null;

  // Callbacks para UI
  let onTelemetry = () => {};
  let onStopClick = () => {};
  let onRouteSelectFromOverview = () => {};
  let onStopApproach = () => {};
  let onLoadingChange = () => {};

  const clock = new THREE.Clock();
  const tempVecA = new THREE.Vector3();
  const tempVecB = new THREE.Vector3();
  const tempVecC = new THREE.Vector3();
  const raycaster = new THREE.Raycaster();
  const rayOrigin = new THREE.Vector3();

  function getGIS() {
    return window.SC_GIS_DATA;
  }

  function lonLatToUV(lon, lat) {
    const G = getGIS().georef;
    return {
      u: G.A * lon + G.B,
      v: G.C * lat + G.D
    };
  }

  function scUvToWorldXZ(u, v) {
    const fit = getGIS().uvFit;
    return {
      x: ((u - fit.bu) / fit.au) * 1.25 * SC_WORLD_SCALE,
      z: -((v - fit.bv) / fit.av) * 1.25 * SC_WORLD_SCALE
    };
  }

  function lonLatToWorldXZ(lon, lat) {
    const uv = lonLatToUV(lon, lat);
    return scUvToWorldXZ(uv.u, uv.v);
  }

  function loadGLBTemplate(url) {
    if (glbCache.has(url)) return glbCache.get(url);
    if (!gltfLoader) gltfLoader = new THREE.GLTFLoader();

    const p = new Promise((resolve, reject) => {
      gltfLoader.load(
        url,
        (gltf) => resolve(gltf.scene),
        undefined,
        (err) => reject(err)
      );
    });
    glbCache.set(url, p);
    return p;
  }

  function cloneGLBScene(template) {
    const clone = template.clone(true);
    clone.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = false;
        child.receiveShadow = true;

        // Suaviza paredes verticais/saias brancas dos GLBs municipais/estaduais usando normal por triângulo
        if (child.geometry && child.geometry.attributes && child.geometry.attributes.position) {
          let geom = child.geometry.index ? child.geometry.toNonIndexed() : child.geometry.clone();
          geom.computeVertexNormals();
          const pos = geom.attributes.position;
          geom.computeBoundingBox();
          const bb = geom.boundingBox;
          const zMin = bb ? bb.min.z : 0;
          const zSpan = bb ? Math.max(0.01, bb.max.z - zMin) : 0.1;
          const cols = new Float32Array(pos.count * 3);

          const pA = new THREE.Vector3(), pB = new THREE.Vector3(), pC = new THREE.Vector3();
          const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), fn = new THREE.Vector3();

          for (let i = 0; i < pos.count; i += 3) {
            pA.fromBufferAttribute(pos, i);
            pB.fromBufferAttribute(pos, i + 1);
            pC.fromBufferAttribute(pos, i + 2);
            e1.subVectors(pB, pA);
            e2.subVectors(pC, pA);
            fn.crossVectors(e1, e2).normalize();

            const triMinZ = Math.min(pA.z, pB.z, pC.z);
            const triMaxZ = Math.max(pA.z, pB.z, pC.z);
            const isVerticalWall = Math.abs(fn.z) < 0.25 && triMinZ <= zMin + Math.min(0.004, zSpan * 0.04);
            const isFlatFloor = triMaxZ <= zMin + Math.min(0.0018, zSpan * 0.015);
            const cR = isVerticalWall || isFlatFloor ? 0.14 : 1.0;
            const cG = isVerticalWall || isFlatFloor ? 0.18 : 1.0;
            const cB = isVerticalWall || isFlatFloor ? 0.23 : 1.0;

            for (let k = 0; k < 3; k++) {
              const o = (i + k) * 3;
              cols[o] = cR;
              cols[o + 1] = cG;
              cols[o + 2] = cB;
            }
          }
          geom.setAttribute("color", new THREE.BufferAttribute(cols, 3));
          child.geometry = geom;
        }

        if (child.material) {
          child.material = child.material.clone();
          child.material.vertexColors = true;
          if (child.material.roughness !== undefined) child.material.roughness = 0.88;
          if (child.material.metalness !== undefined) child.material.metalness = 0.04;
        }
      }
    });
    return clone;
  }

  // Grade espacial 2D O(1) para amostragem exata da altura Y nos GLBs (~10.000x mais rápida que raycaster linear)
  function buildSpatialSurface(meshes, gridRes = 84) {
    const vA = new THREE.Vector3();
    const vB = new THREE.Vector3();
    const vC = new THREE.Vector3();
    const tris = []; // compact flat array of 9 floats per tri

    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;

    meshes.forEach((rootObj) => {
      rootObj.traverse((obj) => {
        if (!obj.isMesh || !obj.geometry || !obj.geometry.attributes.position) return;
        obj.updateWorldMatrix(true, false);
        const pos = obj.geometry.attributes.position;
        const idx = obj.geometry.index;
        const mat = obj.matrixWorld;
        const triCount = idx ? idx.count / 3 : pos.count / 3;

        for (let t = 0; t < triCount; t++) {
          const i0 = idx ? idx.getX(t * 3) : t * 3;
          const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
          const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
          vA.fromBufferAttribute(pos, i0).applyMatrix4(mat);
          vB.fromBufferAttribute(pos, i1).applyMatrix4(mat);
          vC.fromBufferAttribute(pos, i2).applyMatrix4(mat);

          if (vA.x < minX) minX = vA.x; if (vA.x > maxX) maxX = vA.x;
          if (vB.x < minX) minX = vB.x; if (vB.x > maxX) maxX = vB.x;
          if (vC.x < minX) minX = vC.x; if (vC.x > maxX) maxX = vC.x;

          if (vA.z < minZ) minZ = vA.z; if (vA.z > maxZ) maxZ = vA.z;
          if (vB.z < minZ) minZ = vB.z; if (vB.z > maxZ) maxZ = vB.z;
          if (vC.z < minZ) minZ = vC.z; if (vC.z > maxZ) maxZ = vC.z;

          tris.push(vA.x, vA.y, vA.z, vB.x, vB.y, vB.z, vC.x, vC.y, vC.z);
        }
      });
    });

    if (tris.length === 0) {
      return { sampleY: (_x, _z, _floorY, fb = 0) => fb };
    }

    const spanX = Math.max(1e-5, maxX - minX);
    const spanZ = Math.max(1e-5, maxZ - minZ);
    const buckets = new Array(gridRes * gridRes);
    const totalTris = tris.length / 9;

    for (let t = 0; t < totalTris; t++) {
      const o = t * 9;
      const ax = tris[o], az = tris[o + 2];
      const bx = tris[o + 3], bz = tris[o + 5];
      const cx = tris[o + 6], cz = tris[o + 8];
      const tMinX = Math.min(ax, bx, cx), tMaxX = Math.max(ax, bx, cx);
      const tMinZ = Math.min(az, bz, cz), tMaxZ = Math.max(az, bz, cz);
      const ix0 = Math.max(0, Math.min(gridRes - 1, Math.floor(((tMinX - minX) / spanX) * gridRes)));
      const ix1 = Math.max(0, Math.min(gridRes - 1, Math.floor(((tMaxX - minX) / spanX) * gridRes)));
      const iz0 = Math.max(0, Math.min(gridRes - 1, Math.floor(((tMinZ - minZ) / spanZ) * gridRes)));
      const iz1 = Math.max(0, Math.min(gridRes - 1, Math.floor(((tMaxZ - minZ) / spanZ) * gridRes)));

      for (let iz = iz0; iz <= iz1; iz++) {
        const rowOff = iz * gridRes;
        for (let ix = ix0; ix <= ix1; ix++) {
          const key = rowOff + ix;
          if (!buckets[key]) buckets[key] = [t];
          else buckets[key].push(t);
        }
      }
    }

    return {
      sampleY(x, z, floorY = -Infinity, fallbackY = 0) {
        if (x < minX || x > maxX || z < minZ || z > maxZ) return fallbackY;
        const ix = Math.max(0, Math.min(gridRes - 1, Math.floor(((x - minX) / spanX) * gridRes)));
        const iz = Math.max(0, Math.min(gridRes - 1, Math.floor(((z - minZ) / spanZ) * gridRes)));
        const list = buckets[iz * gridRes + ix];
        if (!list) return fallbackY;

        let best = null;
        for (let i = 0; i < list.length; i++) {
          const o = list[i] * 9;
          const ax = tris[o], ay = tris[o + 1], az = tris[o + 2];
          const bx = tris[o + 3], by = tris[o + 4], bz = tris[o + 5];
          const cx = tris[o + 6], cy = tris[o + 7], cz = tris[o + 8];

          const v0x = bx - ax, v0z = bz - az;
          const v1x = cx - ax, v1z = cz - az;
          const denom = v0x * v1z - v1x * v0z;
          if (Math.abs(denom) < 1e-12) continue;

          const v2x = x - ax, v2z = z - az;
          const inv = 1 / denom;
          const u = (v2x * v1z - v1x * v2z) * inv;
          const v = (v0x * v2z - v2x * v0z) * inv;
          const w = 1 - u - v;

          if (u >= -0.015 && v >= -0.015 && w >= -0.015) {
            const y = w * ay + u * by + v * cy;
            if (y > floorY && (best === null || y > best)) {
              best = y;
            }
          }
        }
        return best !== null ? best : fallbackY;
      }
    };
  }

  function sampleMountainPairY(munEntries, wx, wz, fallbackY = 0) {
    let bestY = null;
    for (let m = 0; m < munEntries.length; m++) {
      const ent = munEntries[m];
      const localFloor = (ent.floorY || 0.25) - (ent.offsetY || 0);
      const rawY = ent.sampler.sampleY(wx, wz, localFloor, -9999);
      if (rawY > -9000) {
        const y = rawY + (ent.offsetY || 0);
        if (bestY === null || y > bestY) bestY = y;
      }
    }
    if (bestY !== null) return bestY;
    for (let m = 0; m < munEntries.length; m++) {
      const ent = munEntries[m];
      const rawY = ent.sampler.sampleY(wx, wz, -Infinity, -9999);
      if (rawY > -9000) {
        const y = rawY + (ent.offsetY || 0);
        if (bestY === null || y > bestY) bestY = y;
      }
    }
    return bestY !== null ? bestY : fallbackY;
  }

  // Ruído leve apenas para o fallback procedural da Dona Francisca
  function hash2D(x, z) {
    const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function smoothNoise(x, z) {
    const ix = Math.floor(x);
    const iz = Math.floor(z);
    const fx = x - ix;
    const fz = z - iz;
    const ux = fx * fx * (3 - 2 * fx);
    const uz = fz * fz * (3 - 2 * fz);
    const a = hash2D(ix, iz);
    const b = hash2D(ix + 1, iz);
    const c = hash2D(ix, iz + 1);
    const d = hash2D(ix + 1, iz + 1);
    return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
  }

  function fbm(x, z) {
    let v = 0;
    let amp = 0.55;
    let freq = 1;
    for (let i = 0; i < 4; i++) {
      v += amp * smoothNoise(x * freq, z * freq);
      freq *= 2.05;
      amp *= 0.48;
    }
    return v;
  }

  // Constrói motocicleta 3D estilizada (+ versão compacta/ilustrativa para o mapa de SC)
  function buildMotorcycle(accentHex, scale = 0.55, illustrativeHalo = false) {
    const root = new THREE.Group();
    const tiltGroup = new THREE.Group();
    tiltGroup.scale.setScalar(scale);
    root.add(tiltGroup);
    root.userData.tiltGroup = tiltGroup;

    const tireMat = new THREE.MeshStandardMaterial({ color: 0x181b1f, roughness: 0.85, metalness: 0.1 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3, metalness: 0.8 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x2a3138, roughness: 0.5, metalness: 0.6 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.9 });
    const paintMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(accentHex || "#ff5a1f"),
      emissive: new THREE.Color(accentHex || "#ff5a1f"),
      emissiveIntensity: illustrativeHalo ? 0.32 : 0.12,
      roughness: 0.3,
      metalness: 0.45
    });
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x1e2226, roughness: 0.9 });
    const jacketMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.8 });
    const helmetMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.3 });
    const visorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.9 });

    function makeWheel() {
      const wg = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.16, 10, 22), tireMat);
      tire.rotation.y = Math.PI / 2;
      wg.add(tire);

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 14), rimMat);
      rim.rotation.z = Math.PI / 2;
      wg.add(rim);

      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.18, 10), chromeMat);
      disc.rotation.z = Math.PI / 2;
      wg.add(disc);
      return wg;
    }

    rearWheel = makeWheel();
    rearWheel.position.set(0, 0.46, -0.96);
    tiltGroup.add(rearWheel);

    frontWheel = makeWheel();
    frontWheel.position.set(0, 0.46, 1.02);
    tiltGroup.add(frontWheel);

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 1.48), frameMat);
    chassis.position.set(0, 0.8, 0);
    tiltGroup.add(chassis);

    const engine = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.42, 0.56), chromeMat);
    engine.position.set(0, 0.64, 0.06);
    tiltGroup.add(engine);

    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.12, 10), chromeMat);
    exhaust.rotation.x = Math.PI / 2 - 0.12;
    exhaust.position.set(0.27, 0.56, -0.5);
    tiltGroup.add(exhaust);

    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.68), paintMat);
    tank.position.set(0, 1.15, 0.26);
    tiltGroup.add(tank);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.72), seatMat);
    seat.position.set(0, 1.05, -0.35);
    seat.rotation.x = -0.06;
    tiltGroup.add(seat);

    const beak = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.48), paintMat);
    beak.position.set(0, 1.18, 0.92);
    beak.rotation.x = 0.22;
    tiltGroup.add(beak);

    const forkL = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 1.02, 8), chromeMat);
    forkL.position.set(-0.15, 0.92, 0.84);
    forkL.rotation.x = -0.36;
    tiltGroup.add(forkL);

    const forkR = forkL.clone();
    forkR.position.x = 0.15;
    tiltGroup.add(forkR);

    const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.92, 8), chromeMat);
    handlebar.rotation.z = Math.PI / 2;
    handlebar.position.set(0, 1.38, 0.62);
    tiltGroup.add(handlebar);

    const headMat = new THREE.MeshBasicMaterial({ color: 0xfff8dc });
    const headlight = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.12, 12), headMat);
    headlight.rotation.x = Math.PI / 2;
    headlight.position.set(0, 1.24, 0.92);
    tiltGroup.add(headlight);

    const lightConeMat = new THREE.MeshBasicMaterial({
      color: 0xffe49e,
      transparent: true,
      opacity: illustrativeHalo ? 0.34 : 0.2,
      depthWrite: false
    });
    const lightCone = new THREE.Mesh(new THREE.ConeGeometry(0.85, 3.2, 16, 1, true), lightConeMat);
    lightCone.rotation.x = -Math.PI / 2 + 0.15;
    lightCone.position.set(0, 1.0, 2.5);
    tiltGroup.add(lightCone);

    const tailLight = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.1, 0.08),
      new THREE.MeshBasicMaterial({ color: 0xff3b30 })
    );
    tailLight.position.set(0, 1.05, -0.92);
    tiltGroup.add(tailLight);

    // Piloto
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.64, 0.36), jacketMat);
    torso.position.set(0, 1.46, -0.18);
    torso.rotation.x = 0.26;
    tiltGroup.add(torso);

    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), helmetMat);
    helmet.position.set(0, 1.94, -0.02);
    tiltGroup.add(helmet);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.14), visorMat);
    visor.position.set(0, 1.94, 0.19);
    tiltGroup.add(visor);

    if (illustrativeHalo) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.5, 2.0, 32),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(accentHex || "#ff5a1f"),
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.72,
          depthWrite: false
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.12;
      tiltGroup.add(ring);
    }

    return root;
  }

  // Simplifica pontos muito próximos em XZ e suaviza o perfil Y para evitar quebras/amontoados na estrada
  function buildSmoothRoadPoints(rawPts, minStepXZ = 0.28, smoothPasses = 10, liftY = 0.25) {
    if (!rawPts || rawPts.length < 2) return rawPts || [];
    const filtered = [rawPts[0].clone()];
    for (let i = 1; i < rawPts.length - 1; i++) {
      const prev = filtered[filtered.length - 1];
      const cur = rawPts[i];
      if (Math.hypot(cur.x - prev.x, cur.z - prev.z) >= minStepXZ) {
        filtered.push(cur.clone());
      }
    }
    filtered.push(rawPts[rawPts.length - 1].clone());

    const n = filtered.length;
    if (n >= 3) {
      let ys = filtered.map((p) => p.y);
      for (let pass = 0; pass < smoothPasses; pass++) {
        const next = ys.slice();
        for (let i = 1; i < n - 1; i++) {
          const w0 = ys[Math.max(0, i - 2)];
          const w1 = ys[i - 1];
          const w2 = ys[i];
          const w3 = ys[i + 1];
          const w4 = ys[Math.min(n - 1, i + 2)];
          next[i] = w0 * 0.12 + w1 * 0.22 + w2 * 0.32 + w3 * 0.22 + w4 * 0.12;
        }
        ys = next;
      }
      for (let i = 0; i < n; i++) {
        filtered[i].y = ys[i] + liftY;
      }
    }
    return filtered;
  }

  // Constrói fita plana horizontal contínua (sem torção de TubeGeometry nem z-fighting)
  function buildFlatRibbonGeometry(spacedPts, halfWidth, yOffset = 0) {
    const count = spacedPts.length;
    const positions = new Float32Array(count * 2 * 3);
    const normals = new Float32Array(count * 2 * 3);
    const indices = [];

    for (let i = 0; i < count; i++) {
      const p = spacedPts[i];
      const pPrev = spacedPts[Math.max(0, i - 1)];
      const pNext = spacedPts[Math.min(count - 1, i + 1)];
      let tx = pNext.x - pPrev.x;
      let tz = pNext.z - pPrev.z;
      const len = Math.hypot(tx, tz) || 1;
      tx /= len;
      tz /= len;

      // Perpendicular horizontal no plano XZ
      const rx = -tz * halfWidth;
      const rz = tx * halfWidth;

      const base = i * 6;
      const py = p.y + yOffset;
      positions[base] = p.x - rx;
      positions[base + 1] = py;
      positions[base + 2] = p.z - rz;

      positions[base + 3] = p.x + rx;
      positions[base + 4] = py;
      positions[base + 5] = p.z + rz;

      normals[base] = 0; normals[base + 1] = 1; normals[base + 2] = 0;
      normals[base + 3] = 0; normals[base + 4] = 1; normals[base + 5] = 0;

      if (i < count - 1) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        indices.push(a, c, b, b, c, d);
      }
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geom.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
    geom.setIndex(indices);
    return geom;
  }

  // Estrada contínua suave + rastro luminoso progressivo estilo Qgis2threejs Kibiji
  function buildKibijiRoadAndTrail(curve, colorHex, widthScale = 1.0) {
    const group = new THREE.Group();
    const numSegs = 280;
    const spacedPts = curve.getSpacedPoints(numSegs);

    // 1. Leito contínuo da rodovia (asfalto escuro delicado)
    const baseGeo = buildFlatRibbonGeometry(spacedPts, 0.21 * widthScale, 0.0);
    const baseMat = new THREE.MeshBasicMaterial({
      color: 0x1e293b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.82,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    group.add(new THREE.Mesh(baseGeo, baseMat));

    // 2. Linha guia central delicada
    const guideGeo = new THREE.BufferGeometry().setFromPoints(
      spacedPts.map((p) => new THREE.Vector3(p.x, p.y + 0.025, p.z))
    );
    group.add(
      new THREE.Line(
        guideGeo,
        new THREE.LineBasicMaterial({
          color: 0xe2e8f0,
          transparent: true,
          opacity: 0.45
        })
      )
    );

    // 3. Rastro luminoso Kibiji (mais estreito que o leito, acima sem z-fighting)
    const trailGeo = buildFlatRibbonGeometry(spacedPts, 0.13 * widthScale, 0.045);
    const trailMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colorHex || "#ff5a1f"),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.94,
      depthWrite: false
    });
    const trailMesh = new THREE.Mesh(trailGeo, trailMat);

    growingTrailMaxVerts = trailGeo.index ? trailGeo.index.count : 0;
    growingTrailGeom = trailGeo;
    updateGrowingTrailRange(progress);

    group.add(trailMesh);
    return group;
  }

  function updateGrowingTrailRange(t) {
    if (!growingTrailGeom || growingTrailMaxVerts <= 0) return;
    const clamped = Math.max(0.005, Math.min(1, t));
    // Cada segmento da fita usa 6 índices (2 triângulos)
    const step = 6;
    const count = Math.min(
      growingTrailMaxVerts,
      Math.max(step, Math.floor((clamped * growingTrailMaxVerts) / step) * step)
    );
    growingTrailGeom.setDrawRange(0, count);
  }

  function buildSHPContourLines(surfaceSampler, parentGroup) {
    const GIS = getGIS();

    // Contorno SHP das 15 Regiões Turísticas de SC (apenas linhas, zero polígonos!)
    const regionMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.48
    });

    (GIS.shpRegions || []).forEach((reg) => {
      (reg.rings || []).forEach((ring) => {
        if (!ring || ring.length < 3) return;
        const linePts = [];
        const stride = ring.length > 260 ? 2 : 1;
        for (let i = 0; i < ring.length; i += stride) {
          const [lon, lat] = ring[i];
          const xz = lonLatToWorldXZ(lon, lat);
          const y = surfaceSampler.sampleY(xz.x, xz.z, -Infinity, 0.5) + 0.24;
          linePts.push(new THREE.Vector3(xz.x, y, xz.z));
        }
        const [lon0, lat0] = ring[0];
        const xz0 = lonLatToWorldXZ(lon0, lat0);
        const y0 = surfaceSampler.sampleY(xz0.x, xz0.z, -Infinity, 0.5) + 0.24;
        linePts.push(new THREE.Vector3(xz0.x, y0, xz0.z));

        const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(linePts), regionMat);
        parentGroup.add(line);
      });
    });

    // Destaca o recorte das 2 Serras (os 4 municípios com GLB detalhado) em contorno SHP vivo
    const muns = GIS.mountainMuns || {};
    Object.values(muns).forEach((mun) => {
      const mat = new THREE.LineBasicMaterial({
        color: new THREE.Color(mun.color || "#f59e0b"),
        transparent: true,
        opacity: 0.94
      });
      (mun.rings || []).forEach((ring) => {
        const pts = ring.map(([lon, lat]) => {
          const xz = lonLatToWorldXZ(lon, lat);
          const y = surfaceSampler.sampleY(xz.x, xz.z, -Infinity, 1.0) + 0.36;
          return new THREE.Vector3(xz.x, y, xz.z);
        });
        if (pts.length > 2) {
          parentGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat));
        }
      });
    });
  }

  function buildStopBeaconsAndPins(rota, curve, parentGroup, stateSampler = null, mountainEntries = null, worldGroupScale = 1, beaconScale = 1) {
    markersLayer.innerHTML = "";
    const stampedChecker = window.PassaporteBiker;

    rota.paradas.forEach((parada) => {
      let worldPos;
      if (parada.coords && (stateSampler || mountainEntries)) {
        const xz = lonLatToWorldXZ(parada.coords[1], parada.coords[0]);
        const gx = xz.x * worldGroupScale;
        const gz = xz.z * worldGroupScale;
        const pCurve = curve.getPointAt(Math.max(0, Math.min(1, parada.t)));
        let gy = pCurve.y;
        if (mountainEntries) {
          gy = sampleMountainPairY(mountainEntries, gx, gz, pCurve.y);
        } else if (stateSampler) {
          gy = stateSampler.sampleY(gx, gz, -Infinity, pCurve.y);
        }
        worldPos = new THREE.Vector3(gx, gy, gz);
      } else {
        worldPos = curve.getPointAt(Math.max(0, Math.min(1, parada.t)));
      }

      const cat = window.ROTAS_DUAS_RODAS.categoriasParada[parada.categoria] || {
        icone: "📍",
        cor: "#f59e0b"
      };
      const isStamped =
        parada.stampId && stampedChecker ? stampedChecker.isStamped(parada.stampId) : false;

      const beamColor = new THREE.Color(isStamped ? "#22c55e" : cat.cor);
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14 * beaconScale, 0.24 * beaconScale, 3.2 * beaconScale, 12),
        new THREE.MeshStandardMaterial({
          color: beamColor,
          emissive: beamColor,
          emissiveIntensity: 0.45
        })
      );
      pillar.position.set(worldPos.x, worldPos.y + 1.6 * beaconScale, worldPos.z);
      parentGroup.add(pillar);

      const halo = new THREE.Mesh(
        new THREE.RingGeometry(0.55 * beaconScale, 0.85 * beaconScale, 24),
        new THREE.MeshBasicMaterial({
          color: beamColor,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.72
        })
      );
      halo.rotation.x = -Math.PI / 2;
      halo.position.set(worldPos.x, worldPos.y + 0.18 * beaconScale, worldPos.z);
      parentGroup.add(halo);

      const pin = document.createElement("button");
      pin.type = "button";
      pin.className = "pin3d" + (isStamped ? " is-stamped" : "") + (parada.monumentoNumero ? " is-monumento" : "");
      pin.dataset.stopId = parada.id;
      pin.style.setProperty("--pin-color", isStamped ? "#22c55e" : cat.cor);

      const badgeNum = parada.monumentoNumero
        ? `<span class="pin3d-badge">${parada.monumentoNumero}</span>`
        : "";
      const shortName = parada.nome.split(" · ")[0].replace(/^Monumento #\d+ · /, "");
      const stampMark = parada.stampId ? (isStamped ? " ✓" : " 🏷️") : "";

      pin.innerHTML = `
        <span class="pin3d-dot">${cat.icone}</span>
        ${badgeNum}
        <span class="pin3d-label">${shortName}${stampMark}</span>
      `;
      pin.addEventListener("click", (e) => {
        e.stopPropagation();
        onStopClick(parada, rota);
      });
      pin._pos3D = new THREE.Vector3(
        worldPos.x,
        worldPos.y + 3.9 * beaconScale,
        worldPos.z
      );
      markersLayer.appendChild(pin);
    });
  }

  async function buildStateGLBScene(rota, token) {
    onLoadingChange(true, "Carregando relevo GLB de Santa Catarina + contornos SHP…");
    const scTemplate = await loadGLBTemplate("assets/modelos/sc_terreno.glb");
    if (token !== loadToken) return;

    const scScene = cloneGLBScene(scTemplate);
    scScene.scale.setScalar(SC_WORLD_SCALE);
    scScene.updateMatrixWorld(true);

    const topMeshes = [];
    scScene.traverse((obj) => {
      if (obj.isMesh && obj.geometry) {
        obj.geometry.computeBoundingBox();
        const b = obj.geometry.boundingBox;
        const spanZ = b ? b.max.z - b.min.z : 0;
        const spanY = b ? b.max.y - b.min.y : 0;
        if (Math.max(spanZ, spanY) > 0.02) {
          topMeshes.push(obj);
        }
      }
    });
    if (topMeshes.length === 0) {
      scScene.traverse((obj) => { if (obj.isMesh) topMeshes.push(obj); });
    }

    const stateSampler = buildSpatialSurface(topMeshes, 96);

    const group = new THREE.Group();
    group.add(scScene);

    // 1. Contornos SHP de todas as regiões + municípios das Serras (instantâneo via spatial grid)
    buildSHPContourLines(stateSampler, group);

    // 2. Traçado OSRM/SHP contínuo e suavizado sobre o GLB Estadual
    const scPath = getGIS().paths.scTour || [];
    const rawPts = [];
    for (let i = 0; i < scPath.length; i++) {
      const [lon, lat] = scPath[i];
      const xz = lonLatToWorldXZ(lon, lat);
      const y = stateSampler.sampleY(xz.x, xz.z, -Infinity, 1.5);
      rawPts.push(new THREE.Vector3(xz.x, y, xz.z));
    }

    const pts = buildSmoothRoadPoints(rawPts, 0.35, 10, 0.32);
    currentCurvePoints = pts;
    currentCurve = new THREE.CatmullRomCurve3(pts, false, "centripetal");

    let minY = Infinity, maxY = -Infinity;
    pts.forEach((p) => { if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y; });
    currentAltRange = [minY, Math.max(maxY, minY + 1)];

    // 3. Trilha Kibiji + Motocicleta Pequena Ilustrativa
    const roadGroup = buildKibijiRoadAndTrail(currentCurve, rota.corRota, 1.05);
    motoGroup = buildMotorcycle(rota.corRota, 0.78, true);

    group.add(roadGroup, motoGroup);

    // 4. Monumentos Rota Biker + Pinos das Serras
    buildStopBeaconsAndPins(rota, currentCurve, group, stateSampler, null, 1, 1.05);

    routeGroup = group;
    scene.add(routeGroup);

    smoothYaw = null;
    smoothPitch = 0;
    updateMotorcycleTransform(0);
    const p = currentCurve.getPointAt(progress);
    if (isOverview) {
      controls.target.set(4, 2, 6);
      camera.position.set(14, 134, 134);
      controls.enabled = true;
    } else {
      controls.target.copy(p);
      camera.position.set(p.x - 18, p.y + 18, p.z + 24);
    }
    controls.update();
    onLoadingChange(false, "");
  }

  async function buildSerra2GLBScene(rota, token) {
    const munIds = rota.muns || [];
    onLoadingChange(true, `Costurando os 2 GLBs reais da ${rota.nome}…`);
    const templates = await Promise.all(
      munIds.map((id) => loadGLBTemplate(getGIS().mountainMuns[id].glbUrl))
    );
    if (token !== loadToken) return;

    const group = new THREE.Group();
    const gis = getGIS();
    const munEntries = [];

    const rawScales = munIds.map((id) => {
      const m = gis.mountainMuns[id];
      const bb = m.bboxUV;
      const tb = m.texBounds;
      const af = m.uvAffine;
      const uc = 0.5 * (bb[0] + bb[2]);
      const vc = 0.5 * (bb[1] + bb[3]);
      const p0 = scUvToWorldXZ(bb[0], vc);
      const p1 = scUvToWorldXZ(bb[2], vc);
      const q0 = scUvToWorldXZ(uc, bb[1]);
      const q1 = scUvToWorldXZ(uc, bb[3]);
      const wSC = Math.hypot(p1.x - p0.x, p1.z - p0.z);
      const hSC = Math.hypot(q1.x - q0.x, q1.z - q0.z);
      const sx = wSC / ((tb[2] - tb[0]) / Math.abs(af.ax));
      const sz = hSC / ((tb[3] - tb[1]) / Math.abs(af.ay));
      return { id, m, uc, vc, sx, sz };
    });

    const commonSy = rawScales.reduce((acc, r) => acc + 0.5 * (r.sx + r.sz), 0) / rawScales.length * 1.15;

    rawScales.forEach((info, idx) => {
      const root = cloneGLBScene(templates[idx]);
      const pMid = scUvToWorldXZ(info.uc, info.vc);
      root.scale.set(info.sx * SERRA_ZOOM, commonSy * SERRA_ZOOM, info.sz * SERRA_ZOOM);
      root.position.set(pMid.x * SERRA_ZOOM, 0, pMid.z * SERRA_ZOOM);
      root.updateMatrixWorld(true);
      group.add(root);

      const meshes = [];
      root.traverse((o) => { if (o.isMesh) meshes.push(o); });
      const sampler = buildSpatialSurface(meshes, 72);

      munEntries.push({
        id: info.id,
        meta: info.m,
        root,
        sampler,
        offsetY: 0,
        floorY: 0.4
      });
    });

    // Solda exatamente o desnível entre os 2 GLBs no ponto oficial da divisa (Corte 90m ou Mirante)
    if (munEntries.length === 2) {
      const seamCoord =
        rota.id === "corvo-branco"
          ? { lon: -49.3669334, lat: -28.0564457 } // Corte Corvo Branco
          : { lon: -49.5491106, lat: -28.3930069 }; // Mirante Rio do Rastro
      const seamXZ = lonLatToWorldXZ(seamCoord.lon, seamCoord.lat);
      const sx = seamXZ.x * SERRA_ZOOM;
      const sz = seamXZ.z * SERRA_ZOOM;
      const y0 = munEntries[0].sampler.sampleY(sx, sz, 0.2, -999);
      const y1 = munEntries[1].sampler.sampleY(sx, sz, 0.2, -999);
      if (y0 > 0.2 && y1 > 0.2) {
        const deltaY = y0 - y1;
        munEntries[1].root.position.y += deltaY;
        munEntries[1].root.updateMatrixWorld(true);
        munEntries[1].offsetY = deltaY;
        munEntries[1].floorY = Math.max(0.2, 0.4 + deltaY);
      }
    }

    // Desenha contorno SHP sutil separando os 2 municípios (Grão-Pará ↔ Urubici / Lauro ↔ Bom Jardim)
    munEntries.forEach((ent) => {
      const lineMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(ent.meta.color || "#fbbf24"),
        transparent: true,
        opacity: 0.65
      });
      (ent.meta.rings || []).forEach((ring) => {
        const pts = ring.map(([lon, lat]) => {
          const xz = lonLatToWorldXZ(lon, lat);
          const wx = xz.x * SERRA_ZOOM;
          const wz = xz.z * SERRA_ZOOM;
          const wy = ent.sampler.sampleY(wx, wz, -Infinity, 1.0) + ent.offsetY + 0.14;
          return new THREE.Vector3(wx, wy, wz);
        });
        if (pts.length > 2) {
          group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat));
        }
      });
    });

    // Amostragem SHP da estrada contínua e suavizada sobre os 2 GLBs (sem quebrar nos degraus dos triângulos)
    const rawLonLat = gis.paths[rota.gisPathKey] || [];
    const rawPts = [];
    for (let i = 0; i < rawLonLat.length; i++) {
      const [lon, lat] = rawLonLat[i];
      const xz = lonLatToWorldXZ(lon, lat);
      const wx = xz.x * SERRA_ZOOM;
      const wz = xz.z * SERRA_ZOOM;
      const prevY = rawPts.length > 0 ? rawPts[rawPts.length - 1].y : 1.5;
      const y = sampleMountainPairY(munEntries, wx, wz, prevY);
      rawPts.push(new THREE.Vector3(wx, y, wz));
    }

    const pts = buildSmoothRoadPoints(rawPts, 0.24, 14, 0.26);
    currentCurvePoints = pts;
    currentCurve = new THREE.CatmullRomCurve3(pts, false, "centripetal");

    let minY = Infinity, maxY = -Infinity;
    pts.forEach((p) => { if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y; });
    currentAltRange = [minY, Math.max(maxY, minY + 1)];

    const roadGroup = buildKibijiRoadAndTrail(currentCurve, rota.corRota, 0.65);
    motoGroup = buildMotorcycle(rota.corRota, 0.36, false);
    group.add(roadGroup, motoGroup);

    buildStopBeaconsAndPins(rota, currentCurve, group, null, munEntries, SERRA_ZOOM, 0.56);

    routeGroup = group;
    scene.add(routeGroup);

    smoothYaw = null;
    smoothPitch = 0;
    updateMotorcycleTransform(0);
    const p = currentCurve.getPointAt(progress);
    const tan = currentCurve.getTangentAt(progress).normalize();
    controls.target.copy(p);
    camera.position.set(p.x - tan.x * 12, p.y + 9, p.z - tan.z * 12 + 8);
    controls.update();
    onLoadingChange(false, "");
  }

  // Fallback para Serra Dona Francisca (SC-418) usando traçado OSRM real em relevo esculpido
  function buildProceduralSerraScene(rota) {
    const rawLonLat = getGIS().paths[rota.gisPathKey] || [];
    let minLon = Infinity, maxLon = -Infinity, minLat = Infinity, maxLat = -Infinity;
    rawLonLat.forEach(([lon, lat]) => {
      if (lon < minLon) minLon = lon;
      if (lon > maxLon) maxLon = lon;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    });
    const cx = 0.5 * (minLon + maxLon);
    const cy = 0.5 * (minLat + maxLat);
    const span = Math.max(maxLon - minLon, maxLat - minLat, 0.05);
    const scaleXZ = 125 / span;

    const pts = rawLonLat.map(([lon, lat], i) => {
      const f = i / Math.max(1, rawLonLat.length - 1);
      const x = (lon - cx) * scaleXZ;
      const z = -(lat - cy) * scaleXZ;
      const h = 2.0 + 20.0 * (1 / (1 + Math.exp(-(f - 0.32) * 10))) + f * 3.5;
      return new THREE.Vector3(x, h, z);
    });

    currentCurvePoints = pts;
    currentCurve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.4);
    currentAltRange = [2.0, 25.5];

    const group = new THREE.Group();
    const samples = [];
    for (let i = 0; i <= 140; i++) samples.push(currentCurve.getPointAt(i / 140));

    const size = 210;
    const segs = 120;
    const geom = new THREE.PlaneGeometry(size, size, segs, segs);
    geom.rotateX(-Math.PI / 2);
    const pos = geom.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      let bestDist = Infinity;
      let roadY = 3.0;
      for (let s = 0; s < samples.length; s++) {
        const dx = vx - samples[s].x;
        const dz = vz - samples[s].z;
        const d2 = dx * dx + dz * dz;
        if (d2 < bestDist) { bestDist = d2; roadY = samples[s].y; }
      }
      const dist = Math.sqrt(bestDist);
      const plateauShift = vx < 0 ? 1.5 : -2.5;
      const mountainNoise = (fbm(vx * 0.036 + 5.1, vz * 0.036 + 2.7) - 0.45) * 16.0;
      const blend = 1 - Math.exp(-(dist * dist) / (7.5 * 7.5));
      const h = roadY - 0.16 + blend * (mountainNoise + plateauShift);
      pos.setY(i, Math.max(0.5, h));

      const tElev = Math.max(0, Math.min(1, h / 26));
      colors[i * 3] = 0.10 + tElev * 0.14;
      colors[i * 3 + 1] = 0.30 + tElev * 0.16;
      colors[i * 3 + 2] = 0.19 + tElev * 0.08;
    }
    geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geom.computeVertexNormals();
    const terrainMesh = new THREE.Mesh(
      geom,
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0.04 })
    );
    group.add(terrainMesh);

    const roadGroup = buildKibijiRoadAndTrail(currentCurve, rota.corRota, 1.0);
    motoGroup = buildMotorcycle(rota.corRota, 0.72, false);
    group.add(roadGroup, motoGroup);
    buildStopBeaconsAndPins(rota, currentCurve, group, null, null, 1, 1.15);

    routeGroup = group;
    scene.add(routeGroup);

    updateMotorcycleTransform(0);
    const p = currentCurve.getPointAt(progress);
    controls.target.copy(p);
    camera.position.set(p.x - 16, p.y + 12, p.z + 18);
    controls.update();
    onLoadingChange(false, "");
  }

  function clearSceneContent() {
    if (routeGroup) {
      scene.remove(routeGroup);
      routeGroup = null;
    }
    motoGroup = null;
    growingTrailGeom = null;
    growingTrailMaxVerts = 0;
  }

  function loadRoute(routeId, startT = 0.02, overviewCam = false) {
    const rota =
      window.ROTAS_DUAS_RODAS.rotas.find((r) => r.id === routeId) ||
      window.ROTAS_DUAS_RODAS.rotas[0];

    currentRoute = rota;
    isOverview = overviewCam;
    progress = Math.max(0.005, Math.min(0.99, startT));
    lastNotifiedStopId = null;
    const token = ++loadToken;

    clearSceneContent();
    markersLayer.innerHTML = "";

    const theme = rota.tema3D || { skyTop: 0x0f1d28, fogColor: 0x162633, fogDensity: 0.001 };
    scene.background = new THREE.Color(theme.skyTop);
    scene.fog = new THREE.FogExp2(theme.fogColor, theme.fogDensity);

    if (rota.mode === "state-glb") {
      buildStateGLBScene(rota, token).catch((err) => {
        console.error("Erro ao carregar sc_terreno.glb:", err);
        onLoadingChange(false, "");
      });
    } else if (rota.mode === "serra-2glb") {
      buildSerra2GLBScene(rota, token).catch((err) => {
        console.error("Erro ao carregar par 2-GLB:", err);
        onLoadingChange(false, "");
      });
    } else {
      buildProceduralSerraScene(rota);
    }
  }

  function showOverviewSC() {
    if (currentRoute && currentRoute.id === "sc-estado" && routeGroup && currentCurve) {
      isOverview = true;
      controls.target.set(4, 2, 6);
      camera.position.set(14, 134, 134);
      controls.enabled = true;
      controls.update();
      onLoadingChange(false, "");
      return;
    }
    loadRoute("sc-estado", progress, true);
  }

  function refreshStopBeacons() {
    if (!currentRoute || !routeGroup || !currentCurve) return;
    // Atualiza rótulos/cores das flags sem recarregar GLB pesado
    const stampedChecker = window.PassaporteBiker;
    Array.from(markersLayer.children).forEach((pin) => {
      const stopId = pin.dataset.stopId;
      const parada = currentRoute.paradas.find((p) => p.id === stopId);
      if (!parada) return;
      const cat = window.ROTAS_DUAS_RODAS.categoriasParada[parada.categoria] || { cor: "#f59e0b" };
      const isStamped =
        parada.stampId && stampedChecker ? stampedChecker.isStamped(parada.stampId) : false;
      pin.classList.toggle("is-stamped", isStamped);
      pin.style.setProperty("--pin-color", isStamped ? "#22c55e" : cat.cor);
      const lbl = pin.querySelector(".pin3d-label");
      if (lbl && parada.stampId) {
        const clean = lbl.textContent.replace(/ [✓🏷️]+$/u, "");
        lbl.textContent = clean + (isStamped ? " ✓" : " 🏷️");
      }
    });
  }

  function updateMotorcycleTransform(dt) {
    if (!motoGroup || !currentCurve || !currentRoute) return;

    const p = currentCurve.getPointAt(progress);
    const tan = currentCurve.getTangentAt(progress).normalize();

    // Direção horizontal suavizada para movimento delicado tanto em retas quanto em curvas de serra
    const tAhead = Math.min(1, progress + 0.024);
    const tanAhead = currentCurve.getTangentAt(tAhead).normalize();

    const horizLen = Math.hypot(tan.x, tan.z) || 1;
    const targetYaw = Math.atan2(tan.x, tan.z);
    const targetPitch = Math.max(-0.18, Math.min(0.18, -Math.asin(Math.max(-0.9, Math.min(0.9, tan.y)))));

    if (smoothYaw === null || dt === 0) {
      smoothYaw = targetYaw;
      smoothPitch = targetPitch;
    } else {
      let diffYaw = targetYaw - smoothYaw;
      while (diffYaw > Math.PI) diffYaw -= Math.PI * 2;
      while (diffYaw < -Math.PI) diffYaw += Math.PI * 2;
      const alpha = Math.min(1, dt * 4.8);
      smoothYaw += diffYaw * alpha;
      smoothPitch += (targetPitch - smoothPitch) * Math.min(1, dt * 3.8);
    }

    // Inclinação (lean) delicada e proporcional à curva horizontal
    const h1x = tan.x / horizLen;
    const h1z = tan.z / horizLen;
    const h2Len = Math.hypot(tanAhead.x, tanAhead.z) || 1;
    const h2x = tanAhead.x / h2Len;
    const h2z = tanAhead.z / h2Len;
    const crossY = h1x * h2z - h1z * h2x;
    const targetLean = Math.max(-0.22, Math.min(0.22, crossY * 2.4));
    currentLean += (targetLean - currentLean) * Math.min(1, dt * 4.2 + 0.08);

    const isState = currentRoute.mode === "state-glb";
    const liftY = isState ? 0.08 : 0.05;
    motoGroup.position.set(p.x, p.y + liftY, p.z);
    motoGroup.rotation.order = "YXZ";
    motoGroup.rotation.set(smoothPitch, smoothYaw, 0);

    if (motoGroup.userData.tiltGroup) {
      motoGroup.userData.tiltGroup.rotation.z = currentLean;
    }

    if (playing && dt > 0) {
      const spin = dt * 10 * speedMultiplier;
      if (frontWheel) frontWheel.rotation.x += spin;
      if (rearWheel) rearWheel.rotation.x += spin;
    }

    updateGrowingTrailRange(progress);

    const curveTightness = Math.min(1, Math.abs(currentLean) * 3.2);
    const baseSpeed = isState ? 84 : 58;
    currentSpeedKmh = playing
      ? Math.round((baseSpeed - curveTightness * 22) * (0.75 + speedMultiplier * 0.25))
      : 0;

    if (!isOverview) {
      if (cameraMode === "chase") {
        const fwdX = Math.sin(smoothYaw);
        const fwdZ = Math.cos(smoothYaw);
        const backDist = isState ? -17 : -9.5;
        const upDist = isState ? 12.5 : 5.5;
        const lookDist = isState ? 9 : 5.5;
        tempVecB.set(p.x + fwdX * backDist, p.y + upDist, p.z + fwdZ * backDist);
        camera.position.lerp(tempVecB, Math.min(1, dt * 3.4 + 0.04));
        tempVecC.set(p.x + fwdX * lookDist, p.y + 1.2, p.z + fwdZ * lookDist);
        controls.target.lerp(tempVecC, Math.min(1, dt * 4.2 + 0.06));
        controls.update();
      } else if (cameraMode === "rider") {
        const fwdX = Math.sin(smoothYaw);
        const fwdZ = Math.cos(smoothYaw);
        const scaleR = isState ? 1.0 : 0.7;
        tempVecB.set(p.x + fwdX * 0.35 * scaleR, p.y + (isState ? 2.2 : 1.15), p.z + fwdZ * 0.35 * scaleR);
        camera.position.lerp(tempVecB, Math.min(1, dt * 8 + 0.15));
        tempVecC.set(p.x + fwdX * 15 * scaleR, p.y + (isState ? 1.3 : 0.65), p.z + fwdZ * 15 * scaleR);
        camera.lookAt(tempVecC);
      } else {
        controls.update();
      }
    } else {
      controls.update();
    }

    const altRange = currentRoute.altitudeMax - currentRoute.altitudeMin;
    const altSpan = Math.max(0.5, currentAltRange[1] - currentAltRange[0]);
    const altRatio = Math.max(0, Math.min(1, (p.y - currentAltRange[0]) / altSpan));
    const altitudeM = Math.round(currentRoute.altitudeMin + altRatio * altRange);
    const kmAtual = (progress * currentRoute.distanciaKm).toFixed(1);
    const leanDeg = Math.round(Math.abs(currentLean) * (180 / Math.PI));

    onTelemetry({ progress, altitudeM, speedKmh: currentSpeedKmh, kmAtual, leanDeg });

    // Aproximação automática de paradas & carimbos
    let nearestStop = null;
    let bestD = isState ? 0.024 : 0.032;
    currentRoute.paradas.forEach((st) => {
      const d = Math.abs(st.t - progress);
      if (d < bestD) {
        bestD = d;
        nearestStop = st;
      }
    });
    if (nearestStop && nearestStop.id !== lastNotifiedStopId) {
      lastNotifiedStopId = nearestStop.id;
      onStopApproach(nearestStop, currentRoute);
    }
  }

  function updateProjectedPins() {
    if (!container || !markersLayer) return;
    const w = container.clientWidth;
    const h = container.clientHeight;
    const pins = markersLayer.children;
    for (let i = 0; i < pins.length; i++) {
      const pin = pins[i];
      if (!pin._pos3D) continue;
      tempVecA.copy(pin._pos3D).project(camera);
      if (tempVecA.z > 1) {
        pin.style.opacity = "0";
        pin.style.pointerEvents = "none";
      } else {
        const sx = (tempVecA.x * 0.5 + 0.5) * w;
        const sy = (-tempVecA.y * 0.5 + 0.5) * h;
        pin.style.opacity = "1";
        pin.style.pointerEvents = "auto";
        pin.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
      }
    }
  }

  let pausedRendering = false;
  function setRenderPaused(val) {
    pausedRendering = val;
  }

  function animate() {
    requestAnimationFrame(animate);
    if (pausedRendering) return;

    const dt = Math.min(0.05, clock.getDelta());
    if (playing && currentCurve && currentRoute) {
      const rate = currentRoute.mode === "state-glb" ? 0.011 : 0.022;
      progress += dt * rate * speedMultiplier;
      if (progress > 1) progress = 0.005;
    }

    if (currentCurve) updateMotorcycleTransform(dt);
    renderer.render(scene, camera);
    updateProjectedPins();
  }

  function jumpToProgress(t, keepPlaying = false) {
    progress = Math.max(0.005, Math.min(0.995, t));
    playing = keepPlaying;
    updateMotorcycleTransform(0);
    if (currentCurve && (cameraMode === "orbit" || isOverview)) {
      const p = currentCurve.getPointAt(progress);
      controls.target.copy(p);
      controls.update();
    }
  }

  function setPlaying(val) {
    playing = val;
    if (val) isOverview = false;
  }

  function isPlaying() {
    return playing;
  }

  function setSpeed(mult) {
    speedMultiplier = mult;
  }

  function setCameraMode(mode) {
    cameraMode = mode;
    if (mode !== "orbit") isOverview = false;
    controls.enabled = mode === "orbit" || isOverview;
  }

  function highlightStopPin(stopId) {
    Array.from(markersLayer.children).forEach((el) => {
      el.classList.toggle("is-active", el.dataset.stopId === stopId);
    });
  }

  function getNearestStop() {
    if (!currentRoute) return null;
    let best = currentRoute.paradas[0];
    let bestDist = Infinity;
    currentRoute.paradas.forEach((st) => {
      const d = Math.abs(st.t - progress);
      if (d < bestDist) {
        bestDist = d;
        best = st;
      }
    });
    return best;
  }

  function init(opts) {
    container = document.getElementById(opts.containerId);
    markersLayer = document.getElementById(opts.markersLayerId);
    onTelemetry = opts.onTelemetry || onTelemetry;
    onStopClick = opts.onStopClick || onStopClick;
    onRouteSelectFromOverview = opts.onRouteSelectFromOverview || onRouteSelectFromOverview;
    onStopApproach = opts.onStopApproach || onStopApproach;
    onLoadingChange = opts.onLoadingChange || onLoadingChange;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(
      50,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.3,
      900
    );

    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputEncoding = THREE.sRGBEncoding;
    container.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xdceeff, 0x223026, 0.92);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffe7c4, 1.3);
    sun.position.set(110, 140, 65);
    scene.add(sun);

    const rim = new THREE.DirectionalLight(0x7db3d9, 0.48);
    rim.position.set(-80, 55, -70);
    scene.add(rim);

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.minDistance = 8;
    controls.maxDistance = 320;
    controls.enabled = false;

    window.addEventListener("resize", () => {
      camera.aspect = container.clientWidth / Math.max(1, container.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    });

    // Inicia carregando o Estado SC em GLB + Contornos SHP + Monumentos Biker (ou conforme app.js chamar)
    animate();
  }

  return {
    init,
    loadRoute,
    showOverviewSC,
    refreshStopBeacons,
    jumpToProgress,
    setPlaying,
    isPlaying,
    setSpeed,
    setCameraMode,
    highlightStopPin,
    getNearestStop,
    setRenderPaused
  };
})();
