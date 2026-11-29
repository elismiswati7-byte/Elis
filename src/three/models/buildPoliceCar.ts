import * as THREE from 'three';
import { createContactShadowTexture, createPoliceDecalTexture } from '../proceduralTextures';

export interface PoliceCarRig {
  group: THREE.Group;
  wheels: THREE.Group[];
  redBeacon: THREE.Mesh;
  blueBeacon: THREE.Mesh;
  redLight: THREE.PointLight;
  blueLight: THREE.PointLight;
}

export function buildPoliceCar(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): PoliceCarRig {
  const group = new THREE.Group();
  const wheels: THREE.Group[] = [];

  // Materials
  const whitePaint = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    metalness: 0.25,
    roughness: 0.28,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
  });

  const navyPaint = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    metalness: 0.35,
    roughness: 0.3,
    clearcoat: 0.8,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x090d16,
    metalness: 0.1,
    roughness: 0.08,
    clearcoat: 1.0,
    transparent: true,
    opacity: isSoftwareGl ? 0.78 : 0.88,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.9,
    roughness: 0.18,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.2,
    roughness: 0.75,
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    metalness: 0.05,
    roughness: 0.9,
  });

  const hubcapMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.85,
    roughness: 0.22,
  });

  // Procedural POLISI livery decals
  const hoodDecalTex = createPoliceDecalTexture(
    'POLISI',
    '#1e3a8a',
    '#ffffff',
    '#facc15',
    maxAnisotropy
  );
  const doorDecalTex = createPoliceDecalTexture(
    'POLISI',
    '#0f172a',
    '#ffffff',
    '#38bdf8',
    maxAnisotropy
  );

  // 1. Primary Silhouette: Interceptor Sedan Body (Beveled ExtrudeGeometry)
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-2.22, 0.3);
  bodyShape.lineTo(-2.18, 0.66); // sturdy front bumper/hood
  bodyShape.lineTo(-1.02, 0.78); // hood base
  bodyShape.lineTo(-0.48, 1.32); // tall sedan windshield
  bodyShape.lineTo(0.86, 1.32); // flat patrol roof
  bodyShape.lineTo(1.42, 0.86); // rear window
  bodyShape.lineTo(2.14, 0.78); // trunk deck
  bodyShape.lineTo(2.18, 0.32); // rear bumper
  bodyShape.lineTo(-2.22, 0.3);

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 1.82,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  bodyGeo.translate(0, 0, -0.91);
  bodyGeo.rotateY(-Math.PI / 2);
  const bodyMesh = new THREE.Mesh(bodyGeo, whitePaint);
  bodyMesh.castShadow = !isSoftwareGl;
  bodyMesh.receiveShadow = true;
  group.add(bodyMesh);

  // 2. Dark Navy Police Doors & Lower Trim Band
  const doorBand = new THREE.Mesh(
    new THREE.BoxGeometry(1.98, 0.44, 1.66),
    navyPaint
  );
  doorBand.position.set(0, 0.56, 0.05);
  group.add(doorBand);

  // 3. "POLISI" Decals on Hood & Both Side Doors
  const hoodDecal = new THREE.Mesh(
    new THREE.PlaneGeometry(1.36, 0.66),
    new THREE.MeshStandardMaterial({
      map: hoodDecalTex,
      roughness: 0.35,
      metalness: 0.1,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  hoodDecal.rotation.x = -Math.PI / 2 + 0.11;
  hoodDecal.position.set(0, 0.81, -1.56);
  group.add(hoodDecal);

  [-1.005, 1.005].forEach((xPos) => {
    const sideDecal = new THREE.Mesh(
      new THREE.PlaneGeometry(1.42, 0.4),
      new THREE.MeshStandardMaterial({
        map: doorDecalTex,
        roughness: 0.35,
        metalness: 0.1,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      })
    );
    sideDecal.position.set(xPos, 0.58, 0.05);
    sideDecal.rotation.y = xPos < 0 ? -Math.PI / 2 : Math.PI / 2;
    group.add(sideDecal);
  });

  // 4. Tinted Cabin Glass (Windshield, Side Windows, Rear)
  const cabinShape = new THREE.Shape();
  cabinShape.moveTo(-0.98, 0.8);
  cabinShape.lineTo(-0.47, 1.29);
  cabinShape.lineTo(0.84, 1.29);
  cabinShape.lineTo(1.36, 0.86);
  cabinShape.lineTo(-0.98, 0.8);

  const cabinGeo = new THREE.ExtrudeGeometry(cabinShape, {
    depth: 1.56,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  cabinGeo.translate(0, 0, -0.78);
  cabinGeo.rotateY(-Math.PI / 2);
  const cabinMesh = new THREE.Mesh(cabinGeo, glassMat);
  group.add(cabinMesh);

  // 5. Front Bullbar / Push Bumper & Grille
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.24, 0.12), trimMat);
  grille.position.set(0, 0.54, -2.23);
  group.add(grille);

  const pushBarCenter = new THREE.Mesh(
    new THREE.BoxGeometry(1.16, 0.08, 0.12),
    chromeMat
  );
  pushBarCenter.position.set(0, 0.62, -2.35);
  group.add(pushBarCenter);

  const pushBarLower = new THREE.Mesh(
    new THREE.BoxGeometry(1.36, 0.1, 0.16),
    trimMat
  );
  pushBarLower.position.set(0, 0.36, -2.32);
  group.add(pushBarLower);

  [-0.46, 0.46].forEach((xPos) => {
    const upright = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.44, 0.14),
      trimMat
    );
    upright.position.set(xPos, 0.52, -2.33);
    group.add(upright);
  });

  // 6. Roof Police Lightbar (Red + White Center + Blue + PointLights)
  const lightbarBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.34, 0.06, 0.32),
    trimMat
  );
  lightbarBase.position.set(0, 1.4, 0.15);
  group.add(lightbarBase);

  const redBeaconMat = new THREE.MeshStandardMaterial({
    color: 0xff2222,
    emissive: 0xef4444,
    emissiveIntensity: 3.0,
    roughness: 0.15,
  });
  const blueBeaconMat = new THREE.MeshStandardMaterial({
    color: 0x2266ff,
    emissive: 0x3b82f6,
    emissiveIntensity: 3.0,
    roughness: 0.15,
  });

  const redBeacon = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.14, 0.26),
    redBeaconMat
  );
  redBeacon.position.set(-0.42, 1.49, 0.15);
  group.add(redBeacon);

  const centerPod = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.14, 0.26),
    chromeMat
  );
  centerPod.position.set(0, 1.49, 0.15);
  group.add(centerPod);

  const blueBeacon = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.14, 0.26),
    blueBeaconMat
  );
  blueBeacon.position.set(0.42, 1.49, 0.15);
  group.add(blueBeacon);

  // Real alternating emergency PointLights
  const redLight = new THREE.PointLight(0xef4444, 3.5, 11, 2);
  redLight.position.set(-0.5, 1.75, 0.15);
  group.add(redLight);

  const blueLight = new THREE.PointLight(0x3b82f6, 3.5, 11, 2);
  blueLight.position.set(0.5, 1.75, 0.15);
  group.add(blueLight);

  // 7. Headlights & Taillights
  const hlMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xe0f2fe,
    emissiveIntensity: 2.0,
  });
  [-0.72, 0.72].forEach((xPos) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.15, 0.1), hlMat);
    hl.position.set(xPos, 0.58, -2.23);
    group.add(hl);
  });

  const tlMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0xef4444,
    emissiveIntensity: 1.8,
  });
  [-0.72, 0.72].forEach((xPos) => {
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.08), tlMat);
    tl.position.set(xPos, 0.64, 2.21);
    group.add(tl);
  });

  // 8. Four Patrol Wheels
  const wheelPositions: [number, number, number][] = [
    [-0.96, 0.37, -1.36],
    [0.96, 0.37, -1.36],
    [-0.96, 0.37, 1.32],
    [0.96, 0.37, 1.32],
  ];

  const tireGeo = new THREE.CylinderGeometry(0.37, 0.37, 0.26, 20);
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.27, 16);
  rimGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.28, 12);
  hubGeo.rotateZ(Math.PI / 2);

  wheelPositions.forEach(([wx, wy, wz]) => {
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(wx, wy, wz);

    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.castShadow = !isSoftwareGl;
    wheelGroup.add(tire);

    const rim = new THREE.Mesh(rimGeo, trimMat);
    wheelGroup.add(rim);

    const hub = new THREE.Mesh(hubGeo, hubcapMat);
    wheelGroup.add(hub);

    wheels.push(wheelGroup);
    group.add(wheelGroup);
  });

  // 9. Contact Shadow Plane
  const shadowTex = createContactShadowTexture();
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 5.0),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.7,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.025;
  group.add(shadowPlane);

  return {
    group,
    wheels,
    redBeacon,
    blueBeacon,
    redLight,
    blueLight,
  };
}
