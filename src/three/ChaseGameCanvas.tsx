import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GameScreen } from '../types/game';
import { buildSportCar } from './models/buildSportCar';
import { buildPoliceCar } from './models/buildPoliceCar';
import { buildEnvironment } from './models/buildEnvironment';
import { createMysteryBoxTexture } from './proceduralTextures';
import { soundEngine } from '../audio/soundEngine';

export interface ChaseGameCanvasProps {
  screen: GameScreen;
  targetLane: number; // -1 (left), 0 (center), 1 (right)
  speedKmh: number;
  policeGap: number; // 0 (caught) to 100 (safe)
  isQuestionOpen: boolean;
  boostSignal: number; // increment to trigger nitro flames
  surgeSignal: number; // increment to trigger police surge
  isVictory: boolean;
  onLaneSelect: (lane: number) => void;
  onTriggerQuestion: () => void;
  onPoliceTick: (dt: number) => void;
}

const LANE_X = [-3.2, 0, 3.2];

// Pre-allocated math helpers (zero GC in render loop)
const _camPos = new THREE.Vector3();
const _camLook = new THREE.Vector3();
const _targetCamPos = new THREE.Vector3();
const _targetCamLook = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _pointer = new THREE.Vector2();

interface MysteryBoxInstance {
  group: THREE.Group;
  cube: THREE.Mesh;
  ring: THREE.Mesh;
  lane: number;
  z: number;
  active: boolean;
  variant: 'blue' | 'gold';
}

export const ChaseGameCanvas: React.FC<ChaseGameCanvasProps> = ({
  screen,
  targetLane,
  speedKmh,
  policeGap,
  isQuestionOpen,
  boostSignal,
  surgeSignal,
  isVictory,
  onLaneSelect,
  onTriggerQuestion,
  onPoliceTick,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  // Sync latest React props into mutable refs so WebGL scene never tears down
  const stateRef = useRef({
    screen,
    targetLane,
    speedKmh,
    policeGap,
    isQuestionOpen,
    isVictory,
  });
  stateRef.current = {
    screen,
    targetLane,
    speedKmh,
    policeGap,
    isQuestionOpen,
    isVictory,
  };

  const callbacksRef = useRef({
    onLaneSelect,
    onTriggerQuestion,
    onPoliceTick,
  });
  callbacksRef.current = {
    onLaneSelect,
    onTriggerQuestion,
    onPoliceTick,
  };

  const fxTimersRef = useRef({
    nitro: 0,
    surge: 0,
    boxCooldown: 0.9,
  });

  useEffect(() => {
    if (boostSignal > 0) {
      fxTimersRef.current.nitro = 2.0;
    }
  }, [boostSignal]);

  useEffect(() => {
    if (surgeSignal > 0) {
      fxTimersRef.current.surge = 1.6;
    }
  }, [surgeSignal]);

  // Reset box cooldown whenever entering playing mode
  useEffect(() => {
    if (screen === 'playing') {
      fxTimersRef.current.boxCooldown = 1.1;
    }
  }, [screen]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Software WebGL detection (only for rendering cost)
    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(58, width / height, 0.2, 340);

    // 2. Mandatory Studio Environment Reflection (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3. 3-Point Warm/Cool Studio + Daylight Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x3f6212, 0.85);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
    sunLight.position.set(18, 28, -24);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 90;
    const d = 18;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.8);
    rimLight.position.set(-14, 10, 18);
    scene.add(rimLight);

    // 4. Build Environment, Sport Car, Police Car
    const envRig = buildEnvironment(scene, isSoftwareGl, maxAnisotropy);
    const sportCar = buildSportCar(isSoftwareGl);
    const policeCar = buildPoliceCar(isSoftwareGl, maxAnisotropy);

    scene.add(sportCar.group);
    scene.add(policeCar.group);

    // 5. Mystery Question Boxes Pool (6 reusable 3D '?' boxes)
    const blueBoxTex = createMysteryBoxTexture('blue', maxAnisotropy);
    const goldBoxTex = createMysteryBoxTexture('gold', maxAnisotropy);
    const boxGeo = new THREE.BoxGeometry(1.5, 1.5, 1.5);
    const blueBoxMat = new THREE.MeshStandardMaterial({
      map: blueBoxTex,
      roughness: 0.25,
      metalness: 0.15,
      emissive: 0x0284c7,
      emissiveIntensity: 0.35,
    });
    const goldBoxMat = new THREE.MeshStandardMaterial({
      map: goldBoxTex,
      roughness: 0.25,
      metalness: 0.2,
      emissive: 0xd97706,
      emissiveIntensity: 0.35,
    });

    const ringGeo = new THREE.RingGeometry(0.75, 1.05, 24);
    ringGeo.rotateX(-Math.PI / 2);
    const blueRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
    });
    const goldRingMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
    });

    const mysteryBoxes: MysteryBoxInstance[] = [];
    for (let i = 0; i < 6; i++) {
      const variant: 'blue' | 'gold' = i % 2 === 0 ? 'blue' : 'gold';
      const boxGroup = new THREE.Group();
      const cube = new THREE.Mesh(
        boxGeo,
        variant === 'blue' ? blueBoxMat : goldBoxMat
      );
      cube.position.y = 1.15;
      cube.castShadow = !isSoftwareGl;
      boxGroup.add(cube);

      const ring = new THREE.Mesh(
        ringGeo,
        variant === 'blue' ? blueRingMat : goldRingMat
      );
      ring.position.y = 0.04;
      boxGroup.add(ring);

      boxGroup.visible = false;
      scene.add(boxGroup);
      mysteryBoxes.push({
        group: boxGroup,
        cube,
        ring,
        lane: 0,
        z: -80,
        active: false,
        variant,
      });
    }

    // 6. Speed / Nitro Particle Streaks
    const streakCount = 40;
    const streakPositions = new Float32Array(streakCount * 3);
    for (let i = 0; i < streakCount; i++) {
      streakPositions[i * 3] = (Math.random() - 0.5) * 14;
      streakPositions[i * 3 + 1] = 0.4 + Math.random() * 3.2;
      streakPositions[i * 3 + 2] = -60 + Math.random() * 75;
    }
    const streakGeo = new THREE.BufferGeometry();
    streakGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(streakPositions, 3)
    );
    const streakMat = new THREE.PointsMaterial({
      color: 0xfef08a,
      size: 0.16,
      transparent: true,
      opacity: 0.55,
    });
    const speedParticles = new THREE.Points(streakGeo, streakMat);
    scene.add(speedParticles);

    // Pre-warm shaders on hardware GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Helper: spawn a wave of 2 or 3 '?' boxes across highway lanes
    const spawnMysteryWave = () => {
      const lanes = [-1, 0, 1];
      // Shuffle lanes and pick 2 or 3
      for (let i = lanes.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [lanes[i], lanes[j]] = [lanes[j], lanes[i]];
      }
      const waveCount = Math.random() > 0.35 ? 2 : 3;
      let spawned = 0;
      for (let i = 0; i < mysteryBoxes.length && spawned < waveCount; i++) {
        const b = mysteryBoxes[i];
        if (!b.active) {
          b.active = true;
          b.lane = lanes[spawned];
          b.z = -78 - spawned * 6;
          b.group.position.set(LANE_X[b.lane + 1], 0, b.z);
          b.group.visible = true;
          spawned++;
        }
      }
    };

    const hideAllBoxes = () => {
      mysteryBoxes.forEach((b) => {
        b.active = false;
        b.group.visible = false;
      });
    };

    // Click / Tap directly on canvas to steer into lanes or click '?' boxes!
    const handlePointerDown = (e: PointerEvent) => {
      if (stateRef.current.screen !== 'playing' || stateRef.current.isQuestionOpen)
        return;

      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      // First check if user clicked directly on a 3D Mystery Box
      _raycaster.setFromCamera(_pointer, camera);
      const activeCubes = mysteryBoxes
        .filter((b) => b.active)
        .map((b) => b.cube);
      const hits = _raycaster.intersectObjects(activeCubes, false);
      if (hits.length > 0) {
        const hitBox = mysteryBoxes.find((b) => b.cube === hits[0].object);
        if (hitBox) {
          callbacksRef.current.onLaneSelect(hitBox.lane);
          soundEngine.playSteer();
          return;
        }
      }

      // Otherwise steer left/center/right based on horizontal screen third
      if (_pointer.x < -0.25) {
        callbacksRef.current.onLaneSelect(
          Math.max(-1, stateRef.current.targetLane - 1)
        );
        soundEngine.playSteer();
      } else if (_pointer.x > 0.25) {
        callbacksRef.current.onLaneSelect(
          Math.min(1, stateRef.current.targetLane + 1)
        );
        soundEngine.playSteer();
      } else {
        callbacksRef.current.onLaneSelect(0);
        soundEngine.playSteer();
      }
    };
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);

    // WebGL context loss safety
    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener(
      'webglcontextrestored',
      onContextRestored
    );

    // Resize observer
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Initialize camera & actor positions cleanly for Title Screen
    let sportX = -1.2;
    let policeX = 1.4;
    let sportRoll = 0;
    let sportYaw = 0;
    _camPos.set(0.2, 2.5, 5.2);
    _camLook.set(-0.2, 1.0, -35);
    camera.position.copy(_camPos);
    camera.lookAt(_camLook);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;

      const rawDt = clock.getDelta();
      const dt = Math.min(rawDt, 0.08);
      const elapsed = clock.getElapsedTime();
      const st = stateRef.current;

      // Update FX timers
      if (fxTimersRef.current.nitro > 0) {
        fxTimersRef.current.nitro = Math.max(0, fxTimersRef.current.nitro - dt);
      }
      if (fxTimersRef.current.surge > 0) {
        fxTimersRef.current.surge = Math.max(0, fxTimersRef.current.surge - dt);
      }

      // Alternating Police Lightbar Flash (always alive!)
      const flashPhase = Math.sin(elapsed * 16) > 0;
      const redMat = policeCar.redBeacon
        .material as THREE.MeshStandardMaterial;
      const blueMat = policeCar.blueBeacon
        .material as THREE.MeshStandardMaterial;
      redMat.emissiveIntensity = flashPhase ? 4.2 : 0.25;
      blueMat.emissiveIntensity = flashPhase ? 0.25 : 4.2;
      policeCar.redLight.intensity = flashPhase ? 5.5 : 0.2;
      policeCar.blueLight.intensity = flashPhase ? 0.2 : 5.5;

      if (st.screen === 'title' || st.screen === 'dashboard') {
        hideAllBoxes();

        // Storyboard Panel 1 Hero Framing:
        // Both cars facing +Z (driving toward camera) with Borobudur & sunrise behind!
        const swaySport = Math.sin(elapsed * 1.4) * 0.22;
        const swayPolice = Math.cos(elapsed * 1.7) * 0.25;

        sportX = THREE.MathUtils.damp(sportX, -1.25 + swaySport, 4, dt);
        policeX = THREE.MathUtils.damp(policeX, 1.45 + swayPolice, 4, dt);

        sportCar.group.position.set(sportX, 0, -1.8);
        sportCar.group.rotation.set(0, Math.PI + 0.14, 0);

        policeCar.group.position.set(policeX, 0, -8.8);
        policeCar.group.rotation.set(0, Math.PI - 0.08, 0);

        sportCar.nitroFlames.forEach((f) => (f.visible = false));

        // Scroll road backwards (+Z -> -Z) so it looks like cars speed toward viewer
        envRig.updateEnvironment(-24, dt);

        // Spin wheels forward relative to car
        sportCar.wheels.forEach((w) => (w.rotation.x -= dt * 15));
        policeCar.wheels.forEach((w) => (w.rotation.x -= dt * 15));

        if (st.screen === 'title') {
          _targetCamPos.set(0.25, 2.35, 4.9);
          _targetCamLook.set(-0.1, 1.0, -34);
        } else {
          // Slightly wider elevated view behind dashboard panel
          _targetCamPos.set(1.6, 3.2, 6.2);
          _targetCamLook.set(0, 1.0, -28);
        }

        camera.fov = THREE.MathUtils.damp(camera.fov, 54, 5, dt);
        camera.updateProjectionMatrix();
      } else if (st.screen === 'playing') {
        // Active 3D Chase Gameplay!
        const speedFactor = st.isQuestionOpen
          ? 0.28 // Dramatic bullet-time slowdown while answering quiz
          : st.speedKmh / 100;
        const worldScrollSpeed = 24 * speedFactor + (fxTimersRef.current.nitro > 0 ? 12 : 0);

        // Steer sport car smoothly across 3 lanes
        const desiredX = LANE_X[st.targetLane + 1] ?? 0;
        const prevX = sportX;
        sportX = THREE.MathUtils.damp(sportX, desiredX, 10, dt);
        const vx = (sportX - prevX) / Math.max(dt, 0.001);
        sportRoll = THREE.MathUtils.damp(sportRoll, -vx * 0.014, 12, dt);
        sportYaw = THREE.MathUtils.damp(sportYaw, -vx * 0.025, 12, dt);

        const nitroForwardOffset = fxTimersRef.current.nitro > 0 ? -1.1 : 0;
        sportCar.group.position.set(sportX, 0, -4.4 + nitroForwardOffset);
        sportCar.group.rotation.set(0, sportYaw, sportRoll);

        // Nitro flames visibility & flicker
        const showNitro = fxTimersRef.current.nitro > 0;
        sportCar.nitroFlames.forEach((f, idx) => {
          f.visible = showNitro;
          if (showNitro) {
            f.scale.set(
              1 + Math.sin(elapsed * 40 + idx) * 0.2,
              1 + Math.cos(elapsed * 45) * 0.25,
              1 + Math.sin(elapsed * 35) * 0.3
            );
          }
        });

        // Police Car pursues right behind Sport Car!
        // policeGap: 100 => z = +3.4 (safe lead); 0 => z = -0.35 (bumper-to-bumper caught!)
        const policeTargetZ = THREE.MathUtils.lerp(
          -0.25,
          3.45,
          THREE.MathUtils.clamp(st.policeGap / 100, 0, 1)
        );
        const surgeOffset = fxTimersRef.current.surge > 0 ? -0.75 : 0;
        const currentPoliceZ = THREE.MathUtils.damp(
          policeCar.group.position.z,
          policeTargetZ + surgeOffset,
          4.5,
          dt
        );
        policeX = THREE.MathUtils.damp(
          policeX,
          sportX * 0.85 + Math.sin(elapsed * 2.2) * 0.35,
          3.5,
          dt
        );
        policeCar.group.position.set(policeX, 0, currentPoliceZ);
        policeCar.group.rotation.set(0, (sportX - policeX) * 0.04, 0);

        // Spin all wheels forward
        const wheelSpin = worldScrollSpeed * 0.72 * dt;
        sportCar.wheels.forEach((w) => (w.rotation.x -= wheelSpin));
        policeCar.wheels.forEach((w) => (w.rotation.x -= wheelSpin));

        // Scroll highway & roadside trees
        envRig.updateEnvironment(worldScrollSpeed, dt);

        // Update speed streak particles
        const posAttr = speedParticles.geometry.attributes
          .position as THREE.BufferAttribute;
        for (let i = 0; i < streakCount; i++) {
          let pz = posAttr.getZ(i) + worldScrollSpeed * 1.45 * dt;
          if (pz > 16) {
            pz = -62;
            posAttr.setX(i, (Math.random() - 0.5) * 14);
          }
          posAttr.setZ(i, pz);
        }
        posAttr.needsUpdate = true;
        streakMat.opacity = st.isQuestionOpen
          ? 0.15
          : fxTimersRef.current.nitro > 0
          ? 0.9
          : 0.48;

        // Police pressure tick & Mystery Box spawning/collision when driving
        if (!st.isQuestionOpen) {
          callbacksRef.current.onPoliceTick(dt);

          const anyActive = mysteryBoxes.some((b) => b.active);
          if (!anyActive) {
            fxTimersRef.current.boxCooldown -= dt;
            if (fxTimersRef.current.boxCooldown <= 0) {
              spawnMysteryWave();
              fxTimersRef.current.boxCooldown = 1.4;
            }
          }

          let triggered = false;
          for (let i = 0; i < mysteryBoxes.length; i++) {
            const b = mysteryBoxes[i];
            if (!b.active) continue;

            b.z += worldScrollSpeed * dt;
            b.group.position.z = b.z;
            b.cube.rotation.y += dt * 2.2;
            b.cube.position.y = 1.15 + Math.sin(elapsed * 4 + i) * 0.14;
            b.ring.scale.setScalar(1 + Math.sin(elapsed * 5 + i) * 0.08);

            // Check collision with Sport Car
            const boxX = LANE_X[b.lane + 1];
            if (
              !triggered &&
              Math.abs(b.z - sportCar.group.position.z) < 2.25 &&
              Math.abs(boxX - sportX) < 1.55
            ) {
              triggered = true;
              soundEngine.playBoxPickup();
              hideAllBoxes();
              callbacksRef.current.onTriggerQuestion();
              break;
            }

            if (b.z > 14) {
              b.active = false;
              b.group.visible = false;
            }
          }
        } else {
          // Keep any visible boxes gently spinning if frozen
          mysteryBoxes.forEach((b, i) => {
            if (b.active) {
              b.cube.rotation.y += dt * 1.4;
              b.cube.position.y = 1.15 + Math.sin(elapsed * 4 + i) * 0.1;
            }
          });
        }

        // Dynamic Chase Camera framing BOTH Sport Car and Police Car behind it!
        _targetCamPos.set(sportX * 0.42, 4.7, 11.2);
        _targetCamLook.set(sportX * 0.3, 0.9, -15.0);

        const targetFov =
          fxTimersRef.current.nitro > 0
            ? 67
            : st.isQuestionOpen
            ? 54
            : 58 + (st.speedKmh - 95) * 0.04;
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 6, dt);
        camera.updateProjectionMatrix();
      } else if (st.screen === 'result') {
        hideAllBoxes();
        sportCar.nitroFlames.forEach((f) => (f.visible = false));

        // Parked Victory / Bust Scene with Borobudur sunset behind
        sportX = THREE.MathUtils.damp(sportX, -1.35, 4, dt);
        policeX = THREE.MathUtils.damp(policeX, 1.55, 4, dt);

        sportCar.group.position.set(sportX, 0, -2.5);
        sportCar.group.rotation.set(0, Math.PI + 0.25, 0);

        policeCar.group.position.set(
          policeX,
          0,
          st.isVictory ? -5.8 : -3.4
        );
        policeCar.group.rotation.set(0, Math.PI - 0.18, 0);

        const orbitX = Math.sin(elapsed * 0.35) * 1.6;
        _targetCamPos.set(orbitX, 2.6, 5.4);
        _targetCamLook.set(0, 1.0, -22);

        camera.fov = THREE.MathUtils.damp(camera.fov, 54, 4, dt);
        camera.updateProjectionMatrix();
      }

      // Smooth exponential camera damping
      _camPos.x = THREE.MathUtils.damp(_camPos.x, _targetCamPos.x, 6, dt);
      _camPos.y = THREE.MathUtils.damp(_camPos.y, _targetCamPos.y, 6, dt);
      _camPos.z = THREE.MathUtils.damp(_camPos.z, _targetCamPos.z, 6, dt);

      _camLook.x = THREE.MathUtils.damp(_camLook.x, _targetCamLook.x, 7, dt);
      _camLook.y = THREE.MathUtils.damp(_camLook.y, _targetCamLook.y, 7, dt);
      _camLook.z = THREE.MathUtils.damp(_camLook.z, _targetCamLook.z, 7, dt);

      camera.position.copy(_camPos);
      camera.lookAt(_camLook);

      if (!contextLost) {
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        onContextLost
      );
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        onContextRestored
      );

      // Dispose scene geometries, materials, textures
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
      envTarget.dispose();
      blueBoxTex.dispose();
      goldBoxTex.dispose();
      envRig.roadTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 w-full h-full cursor-pointer"
      aria-label="Arena Balap 3D Mobil Sport di Kejar Polisi"
    />
  );
};
