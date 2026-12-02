import * as THREE from 'three';
import {
  PETAL_COUNT,
  createBurstLayer,
  createDustLayer,
  createPetalGeometry,
} from './scene-layers.js';

const BURST_POOL = 180;
const SPARK_COLORS = [
  new THREE.Color('#ffe89e'),
  new THREE.Color('#f4c45c'),
  new THREE.Color('#ffffff'),
];

/** Initialize the ambient and interactive Three.js WebGL scene. */
export function initWeddingScene(canvas) {
  const noop = {
    scrollState: { progress: 0, swirl: 0, glow: 1 },
    emitBurst() {},
    triggerCelebration() {},
    setActive() {},
    dispose() {},
  };
  if (!canvas) return noop;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return noop;
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 40);
  camera.position.set(0, 0, 6);

  const keyLight = new THREE.DirectionalLight(0xffe7a8, 2.4);
  keyLight.position.set(3, 5, 4);
  const rimLight = new THREE.PointLight(0xf6cf7c, 2.0, 18);
  rimLight.position.set(-2.5, -1, 3.5);
  scene.add(new THREE.AmbientLight(0xfff5dc, 1.4), keyLight, rimLight);

  const dust = createDustLayer(pixelRatio);
  scene.add(dust);

  const petalGeom = createPetalGeometry();
  const petalMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: 0.78,
    roughness: 0.28,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.72,
  });
  const petals = new THREE.InstancedMesh(petalGeom, petalMat, PETAL_COUNT);
  const petalPalette = [new THREE.Color('#f7dca0'), new THREE.Color('#dfae51'), new THREE.Color('#f6dfd6'), new THREE.Color('#fff2d4')];
  const petalData = Array.from({ length: PETAL_COUNT }, (_, i) => {
    petals.setColorAt(i, petalPalette[i % petalPalette.length]);
    return {
      x: (Math.random() - 0.5) * 4.4,
      y: (Math.random() - 0.5) * 6.4,
      z: (Math.random() - 0.5) * 2.2,
      speedY: 0.16 + Math.random() * 0.22,
      swayAmp: 0.18 + Math.random() * 0.3,
      swayFreq: 0.5 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2,
      rotX: Math.random() * Math.PI,
      rotY: Math.random() * Math.PI,
      rotSpeed: 0.4 + Math.random() * 0.8,
      scale: 0.65 + Math.random() * 0.7,
    };
  });
  if (petals.instanceColor) petals.instanceColor.needsUpdate = true;
  scene.add(petals);

  const burst = createBurstLayer(BURST_POOL, pixelRatio);
  const burstVel = Array.from({ length: BURST_POOL }, () => ({ vx: 0, vy: 0, vz: 0, life: 0, max: 1 }));
  let burstCursor = 0;
  scene.add(burst.points);

  const ndcVec = new THREE.Vector3();
  const dummy = new THREE.Object3D();
  const scrollState = { progress: 0, swirl: 0, glow: 1 };
  const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };

  function emitBurst(clientX, clientY, count = 12, speed = 1.6) {
    if (reducedMotion || !active) return;
    ndcVec.set((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1, 0.5).unproject(camera);
    const dir = ndcVec.sub(camera.position).normalize();
    const origin = camera.position.clone().add(dir.multiplyScalar((1.2 - camera.position.z) / dir.z));

    for (let i = 0; i < count; i++) {
      const idx = burstCursor;
      burstCursor = (burstCursor + 1) % BURST_POOL;
      const angle = Math.random() * Math.PI * 2;
      const mag = (0.35 + Math.random() * 0.85) * speed;
      burst.positions.set([origin.x + (Math.random() - 0.5) * 0.16, origin.y + (Math.random() - 0.5) * 0.16, origin.z + (Math.random() - 0.5) * 0.35], idx * 3);
      const c = SPARK_COLORS[i % SPARK_COLORS.length];
      burst.colors.set([c.r, c.g, c.b], idx * 3);
      burst.sizes[idx] = 20 + Math.random() * 28;
      burst.alphas[idx] = 1;
      burstVel[idx] = { vx: Math.cos(angle) * mag, vy: Math.sin(angle) * mag + 0.55, vz: (Math.random() - 0.5) * 0.8, life: 0, max: 0.75 + Math.random() * 0.65 };
    }
    burst.posAttr.needsUpdate = burst.colAttr.needsUpdate = burst.sizeAttr.needsUpdate = burst.alphaAttr.needsUpdate = true;
  }

  const onPointerMove = (e) => {
    pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 0.5;
    pointer.targetY = -(e.clientY / window.innerHeight - 0.5) * 0.35;
  };
  const onResize = () => {
    const pr = Math.min(window.devicePixelRatio || 1, 1.75);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(pr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    dust.material.uniforms.uPixelRatio.value = burst.points.material.uniforms.uPixelRatio.value = pr;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('resize', onResize);

  const clock = new THREE.Clock();
  let rafId = 0;
  let active = false;

  function tickLoop() {
    if (!active || document.hidden) {
      rafId = 0;
      return;
    }
    rafId = requestAnimationFrame(tickLoop);
    animate();
  }

  function setActive(next) {
    active = Boolean(next);
    if (active && !document.hidden && !rafId) {
      clock.getDelta();
      rafId = requestAnimationFrame(tickLoop);
    } else if (!active && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  const onVisibilityChange = () => {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (!document.hidden && active && !rafId) {
      clock.getDelta();
      rafId = requestAnimationFrame(tickLoop);
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  function animate() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    pointer.x += (pointer.targetX - pointer.x) * 0.06;
    pointer.y += (pointer.targetY - pointer.y) * 0.06;
    camera.position.set(pointer.x + Math.sin(scrollState.swirl * Math.PI) * 0.25, pointer.y, 6 - scrollState.swirl * 0.45);
    camera.lookAt(0, 0, 0);

    dust.material.uniforms.uTime.value = reducedMotion ? 0 : elapsed;
    dust.material.uniforms.uScroll.value = scrollState.progress;
    dust.material.uniforms.uBoost.value = scrollState.glow;

    for (let i = 0; i < PETAL_COUNT; i++) {
      const p = petalData[i];
      if (!reducedMotion) {
        p.y = p.y < -3.2 ? 3.2 : p.y - p.speedY * dt;
        p.rotX += p.rotSpeed * dt;
        p.rotY += p.rotSpeed * 0.7 * dt;
      }
      dummy.position.set(p.x + Math.sin(elapsed * p.swayFreq + p.phase) * p.swayAmp, ((p.y + scrollState.progress * 2.5 + 3.2) % 6.4) - 3.2, p.z);
      dummy.rotation.set(p.rotX, p.rotY, p.phase);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      petals.setMatrixAt(i, dummy.matrix);
    }
    petals.instanceMatrix.needsUpdate = true;

    let anyBurst = false;
    for (let i = 0; i < BURST_POOL; i++) {
      const b = burstVel[i];
      if (b.life < b.max && burst.alphas[i] > 0) {
        anyBurst = true;
        b.life += dt;
        b.vy -= 1.6 * dt;
        b.vx *= 0.98;
        b.vy *= 0.98;
        burst.positions[i * 3] += b.vx * dt;
        burst.positions[i * 3 + 1] += b.vy * dt;
        burst.positions[i * 3 + 2] += b.vz * dt;
        burst.alphas[i] = Math.max(0, 1 - b.life / b.max);
      }
    }
    if (anyBurst) burst.posAttr.needsUpdate = burst.alphaAttr.needsUpdate = true;

    renderer.render(scene, camera);
  }

  return {
    scrollState,
    emitBurst,
    setActive,
    triggerCelebration: (x, y) => emitBurst(x, y, 70, 2.4),
    dispose() {
      setActive(false);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      dust.geometry.dispose();
      dust.material.dispose();
      petalGeom.dispose();
      petalMat.dispose();
      burst.points.geometry.dispose();
      burst.points.material.dispose();
      renderer.dispose();
    },
  };
}
