import * as THREE from 'three';

export const DUST_COUNT = 150;
export const PETAL_COUNT = 38;

/** Create curved teardrop petal geometry shared across an InstancedMesh. */
export function createPetalGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.075);
  shape.bezierCurveTo(0.05, 0.04, 0.045, -0.04, 0, -0.075);
  shape.bezierCurveTo(-0.045, -0.04, -0.05, 0.04, 0, 0.075);
  const geom = new THREE.ShapeGeometry(shape, 8);
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, (x * x - y * y) * 1.4);
  }
  geom.computeVertexNormals();
  return geom;
}

/** Create luminous floating gold dust particles with a custom GLSL shader. */
export function createDustLayer(pixelRatio) {
  const positions = new Float32Array(DUST_COUNT * 3);
  const colors = new Float32Array(DUST_COUNT * 3);
  const phases = new Float32Array(DUST_COUNT);
  const sizes = new Float32Array(DUST_COUNT);
  const palette = [
    new THREE.Color('#f9e2a3'),
    new THREE.Color('#e6bd63'),
    new THREE.Color('#fff7e0'),
    new THREE.Color('#cfa04a'),
  ];

  for (let i = 0; i < DUST_COUNT; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 6.0;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 6.4;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 3.4;
    const c = palette[i % palette.length];
    colors.set([c.r, c.g, c.b], i * 3);
    phases[i] = Math.random() * Math.PI * 2;
    sizes[i] = 15 + Math.random() * 26;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uScroll: { value: 0 },
      uBoost: { value: 1 },
    },
    vertexShader: `
      uniform float uTime, uPixelRatio, uScroll;
      attribute vec3 aColor;
      attribute float aPhase, aSize;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vColor = aColor;
        vec3 p = position;
        p.x += sin(uTime * 0.45 + aPhase) * 0.22;
        p.y = mod(p.y + uTime * 0.14 + uScroll * 3.2 + 3.2, 6.4) - 3.2;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aSize * uPixelRatio * (1.0 / max(1.0, -mv.z));
        vAlpha = 0.35 + 0.55 * (0.5 + 0.5 * sin(uTime * 1.4 + aPhase * 2.0));
      }
    `,
    fragmentShader: `
      uniform float uBoost;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        gl_FragColor = vec4(vColor, pow(1.0 - d * 2.0, 2.2) * vAlpha * uBoost);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  return new THREE.Points(geometry, material);
}

/** Create pooled dynamic burst particles for interactive moments. */
export function createBurstLayer(poolSize, pixelRatio) {
  const positions = new Float32Array(poolSize * 3);
  const colors = new Float32Array(poolSize * 3);
  const sizes = new Float32Array(poolSize);
  const alphas = new Float32Array(poolSize);

  const geometry = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage);
  const colAttr = new THREE.BufferAttribute(colors, 3).setUsage(THREE.DynamicDrawUsage);
  const sizeAttr = new THREE.BufferAttribute(sizes, 1).setUsage(THREE.DynamicDrawUsage);
  const alphaAttr = new THREE.BufferAttribute(alphas, 1).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', posAttr);
  geometry.setAttribute('aColor', colAttr);
  geometry.setAttribute('aSize', sizeAttr);
  geometry.setAttribute('aAlpha', alphaAttr);

  const material = new THREE.ShaderMaterial({
    uniforms: { uPixelRatio: { value: pixelRatio } },
    vertexShader: `
      uniform float uPixelRatio;
      attribute vec3 aColor;
      attribute float aSize, aAlpha;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vColor = aColor;
        vAlpha = aAlpha;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aSize * uPixelRatio * (1.0 / max(1.0, -mv.z));
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        if (vAlpha <= 0.01) discard;
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        gl_FragColor = vec4(vColor, pow(1.0 - d * 2.0, 1.8) * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  return { points, positions, colors, sizes, alphas, posAttr, colAttr, sizeAttr, alphaAttr };
}
