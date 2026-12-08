/**
 * Three.js Core - Cocomelon 3D Style
 * Configuración base: escena, cámara, luces, renderer, suelo, skybox
 */

import * as THREE from 'three';
import { gsap } from 'gsap';

// ============================================================
// CONFIGURACIÓN GLOBAL (Cocomelon style)
// ============================================================

export const CONFIG = {
  // Resolución
  width: 1920,
  height: 1080,
  fps: 30,

  // Colores Cocomelon (primarios saturados)
  colors: {
    // Background
    skyTop: 0x87CEEB,      // Azul cielo brillante
    skyBottom: 0xE0F7FF,   // Azul muy claro
    ground: 0x7CFC00,      // Verde césped brillante

    // Personajes - Nico (zorro)
    nicoOrange: 0xFF6B00,      // Naranja vibrante
    nicoBelly: 0xFFF8DC,       // Crema/blanco
    nicoEars: 0xFF4500,        // Rojo-naranja
    nicoNose: 0x000000,        // Negro
    nicoEyeWhite: 0xFFFFFF,
    nicoPupil: 0x000000,
    nicoHighlight: 0xFFFFFF,

    // Pajarito azul
    birdBlue: 0x00BFFF,        // Azul profundo
    birdGlow: 0xFFFF00,        // Amarillo glow
    birdWing: 0x87CEEB,
    birdBeak: 0xFF8C00,

    // Conejo
    bunnyWhite: 0xFFFFFF,
    bunnyPink: 0xFF69B4,
    bunnyNose: 0xFF1493,

    // Tortuga
    turtleGreen: 0x32CD32,
    turtleShell: 0x8FBC8F,
    turtleBelly: 0x98FB98,

    // Elementos mágicos
    starGold: 0xFFD700,
    starGlow: 0xFFF8DC,
    magicPink: 0xFF1493,
    magicBlue: 0x00BFFF,
    rainbowColors: [0xFF0000, 0xFF7F00, 0xFFFF00, 0x00FF00, 0x0000FF, 0x4B0082, 0x8F00FF],

    // UI
    uiRed: 0xFF0000,
    uiYellow: 0xFFFF00,
    uiBlue: 0x0000FF,
  },

  // Timing
  bounceDuration: 0.5,
  squashStretch: 1.3,
  defaultEase: 'bounce.out',
};

// ============================================================
// ESCENA BASE
// ============================================================

export function createScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(CONFIG.colors.skyTop);
  return scene;
}

export function createCamera() {
  const aspect = CONFIG.width / CONFIG.height;
  const camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 1000);
  camera.position.set(0, 3, 12);
  camera.lookAt(0, 1, 0);
  return camera;
}

export function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true
  });
  renderer.setSize(CONFIG.width, CONFIG.height);
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  return renderer;
}

// ============================================================
// LUCES ESTILO COCOMELON (brillantes, sin sombras duras)
// ============================================================

export function setupLights(scene) {
  // Luz ambiental fuerte (look flat, brillante)
  const ambient = new THREE.AmbientLight(0xFFFFFF, 0.8);
  scene.add(ambient);

  // Luz direccional principal (sol)
  const sun = new THREE.DirectionalLight(0xFFF8DC, 1.2);
  sun.position.set(10, 20, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.width = 2048;
  sun.shadow.mapSize.height = 2048;
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 50;
  sun.shadow.camera.left = -20;
  sun.shadow.camera.right = 20;
  sun.shadow.camera.top = 20;
  sun.shadow.camera.bottom = -20;
  sun.shadow.bias = -0.001;
  scene.add(sun);

  // Fill light (suaviza)
  const fill = new THREE.DirectionalLight(0x87CEEB, 0.5);
  fill.position.set(-10, 10, -10);
  scene.add(fill);

  // Rim light (brillo en bordes)
  const rim = new THREE.DirectionalLight(0xFFFFE0, 0.3);
  rim.position.set(0, 5, -15);
  scene.add(rim);

  // Hemisphere light para cielo/suelo
  const hemi = new THREE.HemisphereLight(0x87CEEB, 0x7CFC00, 0.6);
  scene.add(hemi);

  return { ambient, sun, fill, rim, hemi };
}

// ============================================================
// SUELO Y CIELO
// ============================================================

export function createGround() {
  // Plano grande de césped
  const geometry = new THREE.PlaneGeometry(200, 200, 50, 50);
  const material = new THREE.MeshStandardMaterial({
    color: CONFIG.colors.ground,
    roughness: 0.9,
    metalness: 0.0,
  });
  const ground = new THREE.Mesh(geometry, material);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  ground.receiveShadow = true;
  return ground;
}

export function createSkybox() {
  // Skybox simple con gradiente (usamos una esfera invertida)
  const geometry = new THREE.SphereGeometry(500, 32, 32);
  geometry.scale(-1, 1, 1); // Invertir normales

  const vertexShader = `
    varying vec3 vWorldPosition;
    void main() {
      vec4 worldPosition = modelMatrix * vec4(position, 1.0);
      vWorldPosition = worldPosition.xyz;
      gl_Position = projectionMatrix * viewMatrix * worldPosition;
    }
  `;

  const fragmentShader = `
    uniform vec3 topColor;
    uniform vec3 bottomColor;
    varying vec3 vWorldPosition;
    void main() {
      float h = normalize(vWorldPosition).y;
      vec3 color = mix(bottomColor, topColor, h * 0.5 + 0.5);
      gl_FragColor = vec4(color, 1.0);
    }
  `;

  const material = new THREE.ShaderMaterial({
    uniforms: {
      topColor: { value: new THREE.Color(CONFIG.colors.skyTop) },
      bottomColor: { value: new THREE.Color(CONFIG.colors.skyBottom) },
    },
    vertexShader,
    fragmentShader,
    side: THREE.BackSide,
    depthWrite: false,
  });

  const sky = new THREE.Mesh(geometry, material);
  return sky;
}

// ============================================================
// NUBES ESTILO COCOMELON (esferas suaves, rebotan)
// ============================================================

export function createCloud(x, y, z, scale = 1) {
  const group = new THREE.Group();

  const cloudMaterial = new THREE.MeshStandardMaterial({
    color: 0xFFFFFF,
    transparent: true,
    opacity: 0.9,
    roughness: 1,
    metalness: 0,
  });

  // Forma de nube: varias esferas
  const positions = [
    [0, 0, 0, 1.2],
    [-0.8, 0.2, 0, 0.8],
    [0.8, 0.2, 0, 0.8],
    [0, 0.5, 0, 0.6],
    [-0.4, -0.2, 0.3, 0.7],
    [0.4, -0.2, 0.3, 0.7],
  ];

  positions.forEach(([px, py, pz, s]) => {
    const geo = new THREE.SphereGeometry(s * scale, 16, 16);
    const mesh = new THREE.Mesh(geo, cloudMaterial);
    mesh.position.set(px * scale, py * scale, pz * scale);
    mesh.castShadow = true;
    group.add(mesh);
  });

  group.position.set(x, y, z);
  return group;
}

export function addClouds(scene, count = 15) {
  for (let i = 0; i < count; i++) {
    const cloud = createCloud(
      (Math.random() - 0.5) * 80,
      15 + Math.random() * 10,
      (Math.random() - 0.5) * 80,
      1.5 + Math.random() * 1.5
    );
    scene.add(cloud);

    // Animar flotar
    gsap.to(cloud.position, {
      x: cloud.position.x + (Math.random() - 0.5) * 10,
      z: cloud.position.z + (Math.random() - 0.5) * 10,
      duration: 20 + Math.random() * 20,
      ease: 'none',
      repeat: -1,
      yoyo: true,
    });

    // Bounce vertical
    gsap.to(cloud.position, {
      y: cloud.position.y + 0.5 + Math.random() * 0.5,
      duration: 3 + Math.random() * 2,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
    });
  }
}

// ============================================================
// FLORES Y DETALLES SUELO
// ============================================================

export function createFlower(x, z, color = 0xFF69B4) {
  const group = new THREE.Group();

  // Tallo
  const stemGeo = new THREE.CylinderGeometry(0.02, 0.03, 0.4, 6);
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x32CD32 });
  const stem = new THREE.Mesh(stemGeo, stemMat);
  stem.position.y = 0.2;
  group.add(stem);

  // Pétalos (5 esferas alrededor)
  const petalGeo = new THREE.SphereGeometry(0.12, 12, 12);
  const petalMat = new THREE.MeshStandardMaterial({ color });

  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const petal = new THREE.Mesh(petalGeo, petalMat);
    petal.position.set(Math.cos(angle) * 0.15, 0.45, Math.sin(angle) * 0.15);
    petal.rotation.x = -Math.PI / 3;
    group.add(petal);
  }

  // Centro
  const centerGeo = new THREE.SphereGeometry(0.08, 12, 12);
  const centerMat = new THREE.MeshStandardMaterial({ color: 0xFFD700 });
  const center = new THREE.Mesh(centerGeo, centerMat);
  center.position.y = 0.42;
  group.add(center);

  group.position.set(x, 0, z);
  return group;
}

export function addFlowers(scene, count = 50) {
  for (let i = 0; i < count; i++) {
    const colors = [0xFF69B4, 0xFFD700, 0xFF4500, 0xFFFFFF, 0x87CEEB];
    const flower = createFlower(
      (Math.random() - 0.5) * 60,
      (Math.random() - 0.5) * 60,
      colors[Math.floor(Math.random() * colors.length)]
    );
    scene.add(flower);

    // Bounce sutil
    gsap.to(flower.rotation, {
      z: (Math.random() - 0.5) * 0.1,
      duration: 2 + Math.random() * 2,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
    });
  }
}

// ============================================================
// ÁRBOLES SIMPLES (estilo low-poly)
// ============================================================

export function createTree(x, z, scale = 1) {
  const group = new THREE.Group();

  // Tronco
  const trunkGeo = new THREE.CylinderGeometry(0.3 * scale, 0.5 * scale, 2 * scale, 8);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.position.y = 1 * scale;
  trunk.castShadow = true;
  group.add(trunk);

  // Copa (3 esferas apiladas)
  const leafGeo = new THREE.SphereGeometry(1.2 * scale, 16, 16);
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x228B22,
    roughness: 0.8,
  });

  const positions = [
    [0, 2.5, 0, 1.0],
    [0, 3.5, 0, 0.8],
    [0, 4.2, 0, 0.6],
  ];

  positions.forEach(([px, py, pz, s]) => {
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.position.set(px * scale, py * scale, pz * scale);
    leaf.scale.setScalar(s);
    leaf.castShadow = true;
    group.add(leaf);
  });

  group.position.set(x, 0, z);
  group.scale.setScalar(scale * (0.8 + Math.random() * 0.4));
  return group;
}

export function addTrees(scene, count = 20) {
  for (let i = 0; i < count; i++) {
    const tree = createTree(
      (Math.random() - 0.5) * 80,
      (Math.random() - 0.5) * 80,
      0.8 + Math.random() * 0.6
    );
    scene.add(tree);
  }
}

// ============================================================
// ESTRELLAS MÁGICAS (para cielo nocturno / efectos)
// ============================================================

export function createStar(x, y, z, size = 0.3) {
  const group = new THREE.Group();

  // Estrella 5 puntas (usamos shape extrudido)
  const starShape = new THREE.Shape();
  const spikes = 5;
  const outerRadius = size;
  const innerRadius = size * 0.4;

  for (let i = 0; i < spikes * 2; i++) {
    const angle = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    const radius = i % 2 === 0 ? outerRadius : innerRadius;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();

  const geo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.02,
    bevelThickness: 0.02,
  });

  const mat = new THREE.MeshStandardMaterial({
    color: CONFIG.colors.starGold,
    emissive: CONFIG.colors.starGold,
    emissiveIntensity: 0.5,
    roughness: 0.3,
    metalness: 0.7,
  });

  const star = new THREE.Mesh(geo, mat);
  star.rotation.x = -Math.PI / 2;
  group.add(star);

  // Glow (sprite)
  const spriteMat = new THREE.SpriteMaterial({
    color: CONFIG.colors.starGlow,
    transparent: true,
    opacity: 0.8,
  });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(size * 3, size * 3, size * 3);
  group.add(sprite);

  group.position.set(x, y, z);
  return group;
}

export function createStarField(scene, count = 100) {
  const stars = [];
  for (let i = 0; i < count; i++) {
    const star = createStar(
      (Math.random() - 0.5) * 100,
      10 + Math.random() * 30,
      (Math.random() - 0.5) * 100,
      0.2 + Math.random() * 0.3
    );
    scene.add(star);
    stars.push(star);

    // Twinkle
    gsap.to(star.children[1].material, {
      opacity: 0.3 + Math.random() * 0.5,
      duration: 1 + Math.random() * 2,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
    });
  }
  return stars;
}

// ============================================================
// PARTÍCULAS MÁGICAS (para pajarito, estrella fugaz, etc.)
// ============================================================

export function createMagicParticles(scene, count = 50, color = 0xFFD700) {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const colors = new Float32Array(count * 3);
  const velocities = [];

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 10;
    positions[i * 3 + 1] = Math.random() * 10;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
    sizes[i] = 0.1 + Math.random() * 0.2;

    const c = new THREE.Color(color);
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;

    velocities.push(new THREE.Vector3(
      (Math.random() - 0.5) * 0.5,
      (Math.random() - 0.5) * 0.5 + 0.5, // Suben
      (Math.random() - 0.5) * 0.5
    ));
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.2,
    vertexColors: true,
    transparent: true,
    opacity: 0.8,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
  });

  const particles = new THREE.Points(geo, mat);
  scene.add(particles);

  return { particles, velocities, positions };
}

export function updateMagicParticles(particleSystem, delta) {
  const { particles, velocities, positions } = particleSystem;
  const pos = particles.geometry.attributes.position.array;

  for (let i = 0; i < velocities.length; i++) {
    pos[i * 3] += velocities[i].x * delta;
    pos[i * 3 + 1] += velocities[i].y * delta;
    pos[i * 3 + 2] += velocities[i].z * delta;

    // Reset si se va muy lejos
    if (pos[i * 3 + 1] > 20) {
      pos[i * 3] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10;
      velocities[i].y = 0.5 + Math.random() * 0.5;
    }
  }

  particles.geometry.attributes.position.needsUpdate = true;
}

// ============================================================
// ARCOIRIS (para estrella fugaz)
// ============================================================

export function createRainbow() {
  const group = new THREE.Group();
  const colors = CONFIG.colors.rainbowColors;

  for (let i = 0; i < colors.length; i++) {
    const torusGeo = new THREE.TorusGeometry(5 + i * 0.4, 0.15, 8, 64, Math.PI);
    const torusMat = new THREE.MeshBasicMaterial({
      color: colors[i],
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
    });
    const torus = new THREE.Mesh(torusGeo, torusMat);
    torus.rotation.x = -Math.PI / 2;
    torus.position.y = 10;
    group.add(torus);
  }

  return group;
}

// ============================================================
// UTILIDADES ANIMACIÓN COCOMELON
// ============================================================

export function bounce(mesh, intensity = 1, duration = 0.5) {
  return gsap.to(mesh.scale, {
    y: 1 * intensity,
    x: 1 * intensity,
    z: 1 * intensity,
    duration,
    ease: 'bounce.out',
  });
}

export function squashStretch(mesh, squashY = 0.7, stretchY = 1.3, duration = 0.3) {
  const tl = gsap.timeline();
  tl.to(mesh.scale, { y: squashY, x: stretchY, z: stretchY, duration: duration * 0.5, ease: 'power2.out' })
    .to(mesh.scale, { y: stretchY, x: squashY, z: squashY, duration: duration * 0.5, ease: 'bounce.out' })
    .to(mesh.scale, { y: 1, x: 1, z: 1, duration: duration * 0.5, ease: 'elastic.out(1, 0.5)' });
  return tl;
}

export function popIn(mesh, delay = 0) {
  mesh.scale.set(0, 0, 0);
  return gsap.to(mesh.scale, {
    x: 1, y: 1, z: 1,
    duration: 0.5,
    delay,
    ease: 'back.out(1.7)',
  });
}

export function popOut(mesh, delay = 0) {
  return gsap.to(mesh.scale, {
    x: 0, y: 0, z: 0,
    duration: 0.3,
    delay,
    ease: 'back.in(1.7)',
  });
}

export function shake(mesh, intensity = 0.2, duration = 0.5) {
  return gsap.to(mesh.position, {
    x: mesh.position.x + (Math.random() - 0.5) * intensity,
    y: mesh.position.y + (Math.random() - 0.5) * intensity,
    duration: duration / 10,
    repeat: 10,
    yoyo: true,
    ease: 'rough({strength: 2, points: 20})',
  });
}

export function lookAt(mesh, target, duration = 0.3) {
  const targetQuat = new THREE.Quaternion();
  const dummy = new THREE.Object3D();
  dummy.position.copy(mesh.position);
  dummy.lookAt(target);
  targetQuat.copy(dummy.quaternion);

  return gsap.to(mesh.quaternion, {
    x: targetQuat.x,
    y: targetQuat.y,
    z: targetQuat.z,
    w: targetQuat.w,
    duration,
    ease: 'power2.out',
  });
}

// ============================================================
// TEXTO 3D (para kinetic typography estilo Cocomelon)
// ============================================================

export function createText3D(text, options = {}) {
  const {
    fontSize = 1,
    color = 0xFFFFFF,
    font = 'bold',
    depth = 0.1,
    curve = 0,
  } = options;

  // Usamos TextGeometry si hay font, sino fallback a sprites
  // Para simplicidad y rendimiento, usamos sprites con canvas texture
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = 512;
  canvas.height = 128;

  ctx.font = `${font} ${fontSize * 48}px "Quicksand", "Nunito Sans", sans-serif`;
  ctx.fillStyle = '#' + new THREE.Color(color).getHexString().padStart(6, '0');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;

  const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(text.length * 0.15, 0.15, 1);

  return sprite;
}

// ============================================================
// EXPORT DEFAULT
// ============================================================

export default {
  CONFIG,
  createScene,
  createCamera,
  createRenderer,
  setupLights,
  createGround,
  createSkybox,
  createCloud,
  addClouds,
  createFlower,
  addFlowers,
  createTree,
  addTrees,
  createStar,
  createStarField,
  createMagicParticles,
  updateMagicParticles,
  createRainbow,
  bounce,
  squashStretch,
  popIn,
  popOut,
  shake,
  lookAt,
  createText3D,
};