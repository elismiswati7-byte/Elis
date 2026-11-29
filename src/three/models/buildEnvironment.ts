import * as THREE from 'three';
import { createRoadTexture } from '../proceduralTextures';

export interface EnvironmentRig {
  roadTexture: THREE.CanvasTexture;
  treesInstanced: THREE.InstancedMesh;
  trunksInstanced: THREE.InstancedMesh;
  guardPostsInstanced: THREE.InstancedMesh;
  treeTransforms: { x: number; z: number; scale: number; rotY: number }[];
  postZList: number[];
  updateEnvironment: (scrollSpeed: number, dt: number) => void;
}

export function buildEnvironment(
  scene: THREE.Scene,
  isSoftwareGl: boolean,
  maxAnisotropy: number
): EnvironmentRig {
  // 1. Sky & Horizon Fog (Bright Golden Sunrise over Nusantara!)
  const skyColor = new THREE.Color(0x93c5fd);
  scene.background = skyColor;
  scene.fog = new THREE.FogExp2(0xcbd5e1, 0.0058);

  // Subtle Gradient Sky Dome
  const skyGeo = new THREE.SphereGeometry(260, 24, 16);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x38bdf8) },
      horizonColor: { value: new THREE.Color(0xfef3c7) },
      bottomColor: { value: new THREE.Color(0x86efac) },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform vec3 bottomColor;
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos).y;
        vec3 col = h >= 0.0
          ? mix(horizonColor, topColor, pow(clamp(h * 1.4, 0.0, 1.0), 0.7))
          : mix(horizonColor, bottomColor, clamp(-h * 3.0, 0.0, 1.0));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyDome);

  // Glowing Morning Sun Disc on the Horizon
  const sunMesh = new THREE.Mesh(
    new THREE.CircleGeometry(18, 32),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, fog: false })
  );
  sunMesh.position.set(16, 26, -195);
  scene.add(sunMesh);

  // 2. Vast Green Nusantara Countryside Ground Plane
  const grassGeo = new THREE.PlaneGeometry(420, 420);
  grassGeo.rotateX(-Math.PI / 2);
  const grassMat = new THREE.MeshStandardMaterial({
    color: 0x4d9b47,
    roughness: 0.92,
    metalness: 0.0,
  });
  const grass = new THREE.Mesh(grassGeo, grassMat);
  grass.position.set(0, -0.04, -70);
  grass.receiveShadow = true;
  scene.add(grass);

  // 3. Highway Asphalt Road (3 Lanes, width = 10.5)
  const roadTexture = createRoadTexture(maxAnisotropy);
  const roadGeo = new THREE.PlaneGeometry(10.5, 260);
  roadGeo.rotateX(-Math.PI / 2);
  const roadMat = new THREE.MeshStandardMaterial({
    map: roadTexture,
    roughness: 0.78,
    metalness: 0.08,
  });
  const road = new THREE.Mesh(roadGeo, roadMat);
  road.position.set(0, 0.0, -70);
  road.receiveShadow = true;
  scene.add(road);

  // Road Gravel Shoulders (offset Y by -0.015 so zero Z-fighting)
  const shoulderGeo = new THREE.PlaneGeometry(14.5, 260);
  shoulderGeo.rotateX(-Math.PI / 2);
  const shoulderMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.9,
  });
  const shoulder = new THREE.Mesh(shoulderGeo, shoulderMat);
  shoulder.position.set(0, -0.015, -70);
  shoulder.receiveShadow = true;
  scene.add(shoulder);

  // 4. Continuous Highway Steel Guardrails
  const railMat = new THREE.MeshStandardMaterial({
    color: 0xd1d5db,
    metalness: 0.72,
    roughness: 0.35,
  });
  [-5.75, 5.75].forEach((xPos) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 260), railMat);
    rail.position.set(xPos, 0.52, -70);
    scene.add(rail);
  });

  // Guardrail Posts (InstancedMesh)
  const postCountPerSide = 44;
  const totalPosts = postCountPerSide * 2;
  const postGeo = new THREE.BoxGeometry(0.14, 0.65, 0.14);
  const guardPostsInstanced = new THREE.InstancedMesh(
    postGeo,
    railMat,
    totalPosts
  );
  const postZList: number[] = [];
  const dummy = new THREE.Object3D();

  for (let i = 0; i < postCountPerSide; i++) {
    const pz = 20 - i * 5;
    postZList.push(pz);
    [-5.82, 5.82].forEach((px, sideIdx) => {
      dummy.position.set(px, 0.32, pz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      guardPostsInstanced.setMatrixAt(i * 2 + sideIdx, dummy.matrix);
    });
  }
  guardPostsInstanced.instanceMatrix.needsUpdate = true;
  guardPostsInstanced.frustumCulled = false;
  scene.add(guardPostsInstanced);

  // 5. Distant Nusantara Mountains & Rolling Green Hills
  const hillMat = new THREE.MeshStandardMaterial({
    color: 0x3f8f4d,
    roughness: 0.95,
    flatShading: true,
  });
  const mountainMat = new THREE.MeshStandardMaterial({
    color: 0x3b6e6c,
    roughness: 0.95,
    flatShading: true,
  });

  const mountainConfigs = [
    { x: -62, z: -155, r: 44, h: 34, mat: mountainMat },
    { x: 68, z: -165, r: 52, h: 38, mat: mountainMat },
    { x: -24, z: -175, r: 36, h: 24, mat: hillMat },
    { x: 30, z: -170, r: 38, h: 22, mat: hillMat },
    { x: -86, z: -120, r: 32, h: 18, mat: hillMat },
    { x: 92, z: -115, r: 34, h: 20, mat: hillMat },
  ];
  mountainConfigs.forEach((m) => {
    const geo = new THREE.ConeGeometry(m.r, m.h, 7);
    const mesh = new THREE.Mesh(geo, m.mat);
    mesh.position.set(m.x, m.h * 0.45, m.z);
    scene.add(mesh);
  });

  // 6. Iconic Distant Candi Borobudur Silhouette (matching storyboard panels 1, 3, 4!)
  const borobudurGroup = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x57534e,
    roughness: 0.92,
    metalness: 0.05,
  });

  // Stepped stone terraces
  const terraceSizes = [
    [32, 3.2, 32, 1.6],
    [25, 2.8, 25, 4.4],
    [19, 2.6, 19, 7.0],
    [13, 2.2, 13, 9.2],
  ];
  terraceSizes.forEach(([w, h, d, y]) => {
    const t = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stoneMat);
    t.position.y = y;
    borobudurGroup.add(t);
  });

  // Main Central Stupa
  const mainBase = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.8, 3.2, 16),
    stoneMat
  );
  mainBase.position.y = 11.8;
  borobudurGroup.add(mainBase);

  const mainDome = new THREE.Mesh(
    new THREE.SphereGeometry(3.8, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    stoneMat
  );
  mainDome.position.y = 13.0;
  borobudurGroup.add(mainDome);

  const spire = new THREE.Mesh(
    new THREE.ConeGeometry(0.85, 3.8, 12),
    stoneMat
  );
  spire.position.y = 17.5;
  borobudurGroup.add(spire);

  // Surrounding small stupas
  for (let a = 0; a < 8; a++) {
    const angle = (a / 8) * Math.PI * 2;
    const stupa = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 1.0, 2.2, 10),
      stoneMat
    );
    stupa.position.set(Math.cos(angle) * 7.2, 11.2, Math.sin(angle) * 7.2);
    borobudurGroup.add(stupa);
  }

  borobudurGroup.position.set(-28, 0, -148);
  scene.add(borobudurGroup);

  // 7. Roadside Tropical Trees (InstancedMesh with ±15% scale & tint variation)
  const treeCount = 52;
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.34, 2.6, 8);
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x78350f,
    roughness: 0.9,
  });
  const trunksInstanced = new THREE.InstancedMesh(
    trunkGeo,
    trunkMat,
    treeCount
  );

  const canopyGeo = new THREE.DodecahedronGeometry(1.7, 1);
  const canopyMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.85,
  });
  const treesInstanced = new THREE.InstancedMesh(
    canopyGeo,
    canopyMat,
    treeCount
  );
  treesInstanced.castShadow = !isSoftwareGl;

  const treeTransforms: { x: number; z: number; scale: number; rotY: number }[] =
    [];
  const tintPalette = [
    new THREE.Color(0x22c55e),
    new THREE.Color(0x16a34a),
    new THREE.Color(0x4ade80),
    new THREE.Color(0x15803d),
  ];

  for (let i = 0; i < treeCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const tx = side * (9.5 + Math.random() * 22);
    const tz = 18 - Math.floor(i / 2) * 7.5 - Math.random() * 3;
    const scale = 0.85 + Math.random() * 0.35;
    const rotY = Math.random() * Math.PI * 2;
    treeTransforms.push({ x: tx, z: tz, scale, rotY });

    dummy.position.set(tx, 1.2 * scale, tz);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    trunksInstanced.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, 3.2 * scale, tz);
    dummy.updateMatrix();
    treesInstanced.setMatrixAt(i, dummy.matrix);
    treesInstanced.setColorAt(i, tintPalette[i % tintPalette.length]);
  }

  trunksInstanced.instanceMatrix.needsUpdate = true;
  treesInstanced.instanceMatrix.needsUpdate = true;
  if (treesInstanced.instanceColor) {
    treesInstanced.instanceColor.needsUpdate = true;
  }
  trunksInstanced.frustumCulled = false;
  treesInstanced.frustumCulled = false;

  scene.add(trunksInstanced);
  scene.add(treesInstanced);

  const updateEnvironment = (scrollSpeed: number, dt: number) => {
    // Scroll road texture seamlessly
    roadTexture.offset.y -= (scrollSpeed * dt) / 18.5;

    // Scroll guardrail posts
    for (let i = 0; i < postZList.length; i++) {
      postZList[i] += scrollSpeed * dt;
      if (postZList[i] > 24) {
        postZList[i] -= postCountPerSide * 5;
      }
      const pz = postZList[i];
      [-5.82, 5.82].forEach((px, sideIdx) => {
        dummy.position.set(px, 0.32, pz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        guardPostsInstanced.setMatrixAt(i * 2 + sideIdx, dummy.matrix);
      });
    }
    guardPostsInstanced.instanceMatrix.needsUpdate = true;

    // Scroll tropical trees
    for (let i = 0; i < treeTransforms.length; i++) {
      const t = treeTransforms[i];
      t.z += scrollSpeed * dt;
      if (t.z > 24) {
        t.z -= (treeCount / 2) * 7.5;
      }
      dummy.position.set(t.x, 1.2 * t.scale, t.z);
      dummy.rotation.set(0, t.rotY, 0);
      dummy.scale.setScalar(t.scale);
      dummy.updateMatrix();
      trunksInstanced.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, 3.2 * t.scale, t.z);
      dummy.updateMatrix();
      treesInstanced.setMatrixAt(i, dummy.matrix);
    }
    trunksInstanced.instanceMatrix.needsUpdate = true;
    treesInstanced.instanceMatrix.needsUpdate = true;
  };

  return {
    roadTexture,
    treesInstanced,
    trunksInstanced,
    guardPostsInstanced,
    treeTransforms,
    postZList,
    updateEnvironment,
  };
}
