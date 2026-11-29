import * as THREE from 'three';
import { createContactShadowTexture } from '../proceduralTextures';

export interface SportCarRig {
  group: THREE.Group;
  wheels: THREE.Group[];
  nitroFlames: THREE.Mesh[];
  headlights: THREE.Mesh[];
}

export function buildSportCar(isSoftwareGl: boolean): SportCarRig {
  const group = new THREE.Group();
  const wheels: THREE.Group[] = [];
  const nitroFlames: THREE.Mesh[] = [];
  const headlights: THREE.Mesh[] = [];

  // Materials
  const carPaint = new THREE.MeshPhysicalMaterial({
    color: 0xdc2626,
    metalness: 0.55,
    roughness: 0.22,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });

  const carbonTrim = new THREE.MeshStandardMaterial({
    color: 0x111827,
    metalness: 0.25,
    roughness: 0.65,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    metalness: 0.1,
    roughness: 0.06,
    clearcoat: 1.0,
    transparent: true,
    opacity: isSoftwareGl ? 0.78 : 0.88,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.92,
    roughness: 0.14,
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    metalness: 0.05,
    roughness: 0.88,
  });

  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xd4d4d8,
    metalness: 0.9,
    roughness: 0.2,
  });

  const caliperMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    metalness: 0.3,
    roughness: 0.35,
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfef08a,
    emissiveIntensity: 2.2,
    roughness: 0.1,
  });

  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xff1111,
    emissive: 0xef4444,
    emissiveIntensity: 2.4,
    roughness: 0.15,
  });

  // 1. Primary Silhouette: Aerodynamic Supercar Body (Beveled ExtrudeGeometry)
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-2.22, 0.26); // front splitter tip
  bodyShape.lineTo(-2.12, 0.48); // front nose
  bodyShape.quadraticCurveTo(-1.55, 0.68, -0.95, 0.72); // sculpted hood
  bodyShape.lineTo(-0.32, 1.12); // steep windshield
  bodyShape.quadraticCurveTo(0.25, 1.18, 0.92, 0.96); // fastback roofline
  bodyShape.lineTo(1.75, 0.84); // rear deck
  bodyShape.lineTo(2.14, 0.72); // rear lip
  bodyShape.lineTo(2.18, 0.3); // rear diffuser
  bodyShape.lineTo(-2.22, 0.26);

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 1.78,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.08,
    bevelSegments: 3,
    curveSegments: 12,
  });
  bodyGeo.translate(0, 0, -0.89);
  bodyGeo.rotateY(-Math.PI / 2);
  const bodyMesh = new THREE.Mesh(bodyGeo, carPaint);
  bodyMesh.castShadow = !isSoftwareGl;
  bodyMesh.receiveShadow = true;
  group.add(bodyMesh);

  // 2. Secondary Read: Sleek Tinted Cockpit Canopy
  const canopyShape = new THREE.Shape();
  canopyShape.moveTo(-0.88, 0.72);
  canopyShape.lineTo(-0.3, 1.1);
  canopyShape.quadraticCurveTo(0.26, 1.16, 0.86, 0.94);
  canopyShape.lineTo(1.15, 0.78);
  canopyShape.lineTo(-0.88, 0.72);

  const canopyGeo = new THREE.ExtrudeGeometry(canopyShape, {
    depth: 1.38,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  canopyGeo.translate(0, 0, -0.69);
  canopyGeo.rotateY(-Math.PI / 2);
  const canopyMesh = new THREE.Mesh(canopyGeo, glassMat);
  group.add(canopyMesh);

  // 3. Carbon Fiber Front Splitter & Side Skirts
  const splitter = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.07, 0.45), carbonTrim);
  splitter.position.set(0, 0.2, -2.08);
  group.add(splitter);

  const undertray = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.1, 4.1), carbonTrim);
  undertray.position.set(0, 0.22, 0);
  group.add(undertray);

  // 4. Side Air Intakes (Left & Right)
  const intakeGeo = new THREE.BoxGeometry(0.14, 0.28, 0.85);
  [-0.95, 0.95].forEach((xPos) => {
    const intake = new THREE.Mesh(intakeGeo, carbonTrim);
    intake.position.set(xPos, 0.56, 0.35);
    group.add(intake);
  });

  // 5. Rear GT Spoiler Wing + Struts
  const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.06, 0.34), carbonTrim);
  wingBlade.position.set(0, 1.12, 1.98);
  wingBlade.rotation.x = 0.12;
  wingBlade.castShadow = !isSoftwareGl;
  group.add(wingBlade);

  [-0.55, 0.55].forEach((xPos) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.18), carbonTrim);
    strut.position.set(xPos, 0.95, 1.95);
    group.add(strut);
  });

  // 6. Rear Diffuser + Quad Chrome Exhausts
  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.18, 0.25), carbonTrim);
  diffuser.position.set(0, 0.3, 2.16);
  group.add(diffuser);

  const exhaustGeo = new THREE.CylinderGeometry(0.065, 0.075, 0.2, 12);
  exhaustGeo.rotateX(Math.PI / 2);
  [-0.58, -0.42, 0.42, 0.58].forEach((xPos) => {
    const pipe = new THREE.Mesh(exhaustGeo, chromeMat);
    pipe.position.set(xPos, 0.32, 2.26);
    group.add(pipe);
  });

  // 7. Nitro Boost Flames (Hidden unless boosting)
  const flameGeo = new THREE.ConeGeometry(0.09, 0.75, 10);
  flameGeo.rotateX(Math.PI / 2);
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.9,
  });
  [-0.5, 0.5].forEach((xPos) => {
    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.position.set(xPos, 0.32, 2.66);
    flame.visible = false;
    nitroFlames.push(flame);
    group.add(flame);
  });

  // 8. LED Headlights & Twin Circular Ferrari-style Taillights
  const hlGeo = new THREE.BoxGeometry(0.32, 0.11, 0.18);
  [-0.64, 0.64].forEach((xPos) => {
    const hl = new THREE.Mesh(hlGeo, headlightMat);
    hl.position.set(xPos, 0.53, -2.06);
    hl.rotation.y = xPos < 0 ? 0.25 : -0.25;
    headlights.push(hl);
    group.add(hl);
  });

  const tlGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16);
  tlGeo.rotateX(Math.PI / 2);
  [-0.68, -0.44, 0.44, 0.68].forEach((xPos) => {
    const tl = new THREE.Mesh(tlGeo, taillightMat);
    tl.position.set(xPos, 0.66, 2.21);
    group.add(tl);
  });

  // 9. Side Mirrors
  [-0.98, 0.98].forEach((xPos) => {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.14), carPaint);
    mirror.position.set(xPos, 0.84, -0.45);
    group.add(mirror);
  });

  // 10. Four Composite Wheels (Tire + Rim + Spokes + Red Caliper)
  const wheelPositions: [number, number, number][] = [
    [-0.96, 0.36, -1.36], // front left
    [0.96, 0.36, -1.36], // front right
    [-0.98, 0.38, 1.32], // rear left
    [0.98, 0.38, 1.32], // rear right
  ];

  const tireGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.28, 24);
  tireGeo.rotateZ(Math.PI / 2);

  const rimGeo = new THREE.CylinderGeometry(0.23, 0.23, 0.29, 16);
  rimGeo.rotateZ(Math.PI / 2);

  const spokeGeo = new THREE.BoxGeometry(0.3, 0.42, 0.05);
  const caliperGeo = new THREE.BoxGeometry(0.16, 0.18, 0.14);

  wheelPositions.forEach(([wx, wy, wz], idx) => {
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(wx, wy, wz);
    const scale = idx >= 2 ? 1.05 : 1.0;
    wheelGroup.scale.setScalar(scale);

    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.castShadow = !isSoftwareGl;
    wheelGroup.add(tire);

    const rim = new THREE.Mesh(rimGeo, rimMat);
    wheelGroup.add(rim);

    // 5-spoke star detail
    for (let s = 0; s < 3; s++) {
      const spoke = new THREE.Mesh(spokeGeo, chromeMat);
      spoke.rotation.x = (s * Math.PI) / 3;
      wheelGroup.add(spoke);
    }

    wheels.push(wheelGroup);
    group.add(wheelGroup);

    // Static brake caliper inside wheel well
    const caliper = new THREE.Mesh(caliperGeo, caliperMat);
    caliper.position.set(wx > 0 ? wx - 0.08 : wx + 0.08, wy + 0.08, wz - 0.1);
    group.add(caliper);
  });

  // 11. Contact Shadow Plane (prevents floating look)
  const shadowTex = createContactShadowTexture();
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 5.1),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.025;
  group.add(shadowPlane);

  return { group, wheels, nitroFlames, headlights };
}
