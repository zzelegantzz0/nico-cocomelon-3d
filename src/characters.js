/**
 * Personajes 3D - Estilo Cocomelon
 * Geometrías simples: esferas, cápsulas, cilindros
 * Colores primarios saturados, formas redondeadas
 */

import * as THREE from 'three';
import { gsap } from 'gsap';
import { CONFIG, bounce, squashStretch, popIn, popOut, shake, lookAt } from './three-core.js';

// ============================================================
// MATERIALES BASE COCOMELON
// ============================================================

const matteMaterial = (color) => new THREE.MeshStandardMaterial({
  color,
  roughness: 0.8,
  metalness: 0.05,
  flatShading: false,
});

const shinyMaterial = (color) => new THREE.MeshStandardMaterial({
  color,
  roughness: 0.3,
  metalness: 0.7,
});

const glowMaterial = (color, intensity = 0.5) => new THREE.MeshStandardMaterial({
  color,
  emissive: color,
  emissiveIntensity: intensity,
  roughness: 0.2,
  metalness: 0.8,
});

// ============================================================
// NICO EL ZORRO (Personaje principal)
// ============================================================

export function createNico() {
  const group = new THREE.Group();
  group.name = 'nico';

  const colors = CONFIG.colors;

  // ---- CUERPO (cápsula redondeada) ----
  const bodyGeo = new THREE.CapsuleGeometry(0.7, 1.0, 16, 32);
  const bodyMat = matteMaterial(colors.nicoOrange);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 1.2;
  body.castShadow = true;
  group.add(body);

  // ---- BARRIGA (elipse blanca) ----
  const bellyGeo = new THREE.SphereGeometry(0.55, 16, 16);
  bellyGeo.scale(1, 0.9, 0.6);
  const bellyMat = matteMaterial(colors.nicoBelly);
  const belly = new THREE.Mesh(bellyGeo, bellyMat);
  belly.position.y = 1.1;
  belly.position.z = 0.55;
  group.add(belly);

  // ---- CABEZA (esfera grande) ----
  const headGeo = new THREE.SphereGeometry(0.85, 24, 24);
  const headMat = matteMaterial(colors.nicoOrange);
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.y = 2.1;
  head.castShadow = true;
  group.add(head);

  // ---- HOCICO (esfera achatada) ----
  const snoutGeo = new THREE.SphereGeometry(0.35, 16, 16);
  snoutGeo.scale(1.2, 0.8, 0.6);
  const snoutMat = matteMaterial(colors.nicoBelly);
  const snout = new THREE.Mesh(snoutGeo, snoutMat);
  snout.position.y = 2.0;
  snout.position.z = 0.95;
  group.add(snout);

  // ---- NARIZ (esfera pequeña negra) ----
  const noseGeo = new THREE.SphereGeometry(0.12, 12, 12);
  const noseMat = matteMaterial(colors.nicoNose);
  const nose = new THREE.Mesh(noseGeo, noseMat);
  nose.position.y = 2.05;
  nose.position.z = 1.25;
  group.add(nose);

  // ---- OJOS (grandes, expresivos estilo Cocomelon) ----
  const eyeWhiteGeo = new THREE.SphereGeometry(0.22, 16, 16);
  eyeWhiteGeo.scale(1, 1.2, 0.5);
  const eyeWhiteMat = matteMaterial(colors.nicoEyeWhite);

  const pupilGeo = new THREE.SphereGeometry(0.12, 12, 12);
  pupilGeo.scale(1, 1.3, 0.5);
  const pupilMat = matteMaterial(colors.nicoPupil);

  const highlightGeo = new THREE.SphereGeometry(0.05, 8, 8);
  const highlightMat = matteMaterial(colors.nicoHighlight);

  // Ojo izquierdo
  const leftEye = new THREE.Group();
  const leftWhite = new THREE.Mesh(eyeWhiteGeo, eyeWhiteMat);
  const leftPupil = new THREE.Mesh(pupilGeo, pupilMat);
  const leftHighlight = new THREE.Mesh(highlightGeo, highlightMat);
  leftPupil.position.z = 0.18;
  leftHighlight.position.set(0.06, 0.06, 0.2);
  leftHighlight.scale.set(0.5, 0.5, 0.5);
  leftEye.add(leftWhite, leftPupil, leftHighlight);
  leftEye.position.set(-0.3, 2.2, 0.8);
  group.add(leftEye);

  // Ojo derecho
  const rightEye = new THREE.Group();
  const rightWhite = new THREE.Mesh(eyeWhiteGeo, eyeWhiteMat);
  const rightPupil = new THREE.Mesh(pupilGeo, pupilMat);
  const rightHighlight = new THREE.Mesh(highlightGeo, highlightMat);
  rightPupil.position.z = 0.18;
  rightHighlight.position.set(0.06, 0.06, 0.2);
  rightHighlight.scale.set(0.5, 0.5, 0.5);
  rightEye.add(rightWhite, rightPupil, rightHighlight);
  rightEye.position.set(0.3, 2.2, 0.8);
  group.add(rightEye);

  // Guardar referencias para animación
  group.userData.leftPupil = leftPupil;
  group.userData.rightPupil = rightPupil;
  group.userData.leftEye = leftEye;
  group.userData.rightEye = rightEye;
  group.userData.head = head;
  group.userData.body = body;
  group.userData.nose = nose;

  // ---- OREJAS (triángulos redondeados = conos) ----
  const earGeo = new THREE.ConeGeometry(0.25, 0.5, 8);
  const earMat = matteMaterial(colors.nicoEars);

  const leftEar = new THREE.Mesh(earGeo, earMat);
  leftEar.position.set(-0.5, 2.6, 0.3);
  leftEar.rotation.x = -Math.PI / 4;
  leftEar.rotation.z = -0.3;
  leftEar.castShadow = true;
  group.add(leftEar);

  const rightEar = new THREE.Mesh(earGeo, earMat);
  rightEar.position.set(0.5, 2.6, 0.3);
  rightEar.rotation.x = -Math.PI / 4;
  rightEar.rotation.z = 0.3;
  rightEar.castShadow = true;
  group.add(rightEar);

  group.userData.leftEar = leftEar;
  group.userData.rightEar = rightEar;

  // ---- COLA (esfera alargada) ----
  const tailGeo = new THREE.SphereGeometry(0.3, 16, 16);
  tailGeo.scale(1, 1.5, 1);
  const tailMat = matteMaterial(colors.nicoOrange);
  const tail = new THREE.Mesh(tailGeo, tailMat);
  tail.position.set(0, 1.0, -1.0);
  tail.rotation.x = Math.PI / 6;
  tail.castShadow = true;
  group.add(tail);
  group.userData.tail = tail;

  // ---- PATAS (cilindros simples) ----
  const legGeo = new THREE.CapsuleGeometry(0.18, 0.6, 8, 16);
  const legMat = matteMaterial(colors.nicoOrange);

  const legPositions = [
    [-0.35, 0.3, 0.3],   // delantera izq
    [0.35, 0.3, 0.3],    // delantera der
    [-0.3, 0.3, -0.5],   // trasera izq
    [0.3, 0.3, -0.5],    // trasera der
  ];

  const legs = [];
  legPositions.forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(x, y, z);
    leg.castShadow = true;
    group.add(leg);
    legs.push(leg);
  });
  group.userData.legs = legs;

  // ---- ANIMACIONES IDLE ----
  startIdleAnimations(group);

  return group;
}

function startIdleAnimations(nico) {
  const { head, tail, leftEar, rightEar, legs } = nico.userData;

  // Respiración (cuerpo sube/baja)
  gsap.to(nico.position, {
    y: 0.05,
    duration: 2,
    ease: 'sine.inOut',
    repeat: -1,
    yoyo: true,
  });

  // Cola mueve
  gsap.to(tail.rotation, {
    z: -0.2,
    duration: 1.5,
    ease: 'sine.inOut',
    repeat: -1,
    yoyo: true,
  });

  // Orejas sutiles
  gsap.to(leftEar.rotation, {
    z: -0.5,
    duration: 3,
    ease: 'sine.inOut',
    repeat: -1,
    yoyo: true,
  });
  gsap.to(rightEar.rotation, {
    z: 0.5,
    duration: 3,
    ease: 'sine.inOut',
    repeat: -1,
    yoyo: true,
  });

  // Parpadeo automático
  blink(nico);
}

export function blink(nico) {
  const { leftPupil, rightPupil } = nico.userData;
  const tl = gsap.timeline();

  tl.to([leftPupil.scale, rightPupil.scale], {
    y: 0.1,
    duration: 0.08,
    ease: 'power2.out',
  })
  .to([leftPupil.scale, rightPupil.scale], {
    y: 1,
    duration: 0.08,
    ease: 'power2.out',
  });

  // Repetir aleatoriamente
  gsap.delayedCall(3 + Math.random() * 4, () => blink(nico));
}

// Expresiones
export function setExpression(nico, expression) {
  const { leftPupil, rightPupil, leftEye, rightEye, head, nose, leftEar, rightEar } = nico.userData;

  const expressions = {
    happy: () => {
      gsap.to([leftPupil.position, rightPupil.position], { y: -0.02, duration: 0.2 });
      gsap.to([leftEar.rotation, rightEar.rotation], { z: 0, duration: 0.3 });
    },
    sad: () => {
      gsap.to([leftPupil.position, rightPupil.position], { y: 0.04, duration: 0.2 });
      gsap.to(leftEar.rotation, { z: -0.8, duration: 0.3 });
      gsap.to(rightEar.rotation, { z: 0.8, duration: 0.3 });
      gsap.to(head.rotation, { x: 0.1, duration: 0.3 });
    },
    excited: () => {
      gsap.to([leftPupil.scale, rightPupil.scale], { x: 1.3, y: 1.3, duration: 0.2 });
      gsap.to([leftEar.rotation, rightEar.rotation], { z: 0, duration: 0.2 });
      bounce(nico, 1.2, 0.4);
    },
    surprised: () => {
      gsap.to([leftPupil.scale, rightPupil.scale], { x: 1.5, y: 1.5, duration: 0.1 });
      gsap.to([leftEar.rotation, rightEar.rotation], { z: -0.2, duration: 0.2 });
      gsap.to(head.rotation, { x: -0.15, duration: 0.2 });
    },
    thinking: () => {
      gsap.to(leftPupil.position, { x: -0.03, duration: 0.2 });
      gsap.to(rightPupil.position, { x: -0.03, duration: 0.2 });
      gsap.to(head.rotation, { y: 0.2, duration: 0.3 });
    },
    sleepy: () => {
      gsap.to([leftPupil.scale, rightPupil.scale], { y: 0.2, duration: 0.3 });
      gsap.to([leftEar.rotation, rightEar.rotation], { z: 0.3, duration: 0.3 });
    },
    default: () => {
      gsap.to([leftPupil.position, rightPupil.position], { x: 0, y: 0, duration: 0.3 });
      gsap.to([leftPupil.scale, rightPupil.scale], { x: 1, y: 1, duration: 0.3 });
      gsap.to([leftEar.rotation, rightEar.rotation], { z: leftEar.rotation.z > 0 ? 0.3 : -0.3, duration: 0.3 });
      gsap.to(head.rotation, { x: 0, y: 0, duration: 0.3 });
    },
  };

  if (expressions[expression]) expressions[expression]();
}

// Acciones
export function nicoWalk(nico, duration = 1) {
  const { legs, body, tail } = nico.userData;
  const tl = gsap.timeline({ repeat: -1 });

  // Patas alternadas
  tl.to([legs[0].rotation, legs[3].rotation], { x: -0.5, duration: duration/4, ease: 'power1.out' }, 0)
    .to([legs[1].rotation, legs[2].rotation], { x: 0.5, duration: duration/4, ease: 'power1.out' }, 0)
    .to([legs[0].rotation, legs[3].rotation], { x: 0.5, duration: duration/4, ease: 'power1.in' }, duration/4)
    .to([legs[1].rotation, legs[2].rotation], { x: -0.5, duration: duration/4, ease: 'power1.in' }, duration/4)
    .to([legs[0].rotation, legs[3].rotation], { x: 0, duration: duration/4 }, duration/2)
    .to([legs[1].rotation, legs[2].rotation], { x: 0, duration: duration/4 }, duration/2);

  // Balanceo cuerpo
  gsap.to(body.rotation, {
    z: 0.05,
    duration: duration/2,
    ease: 'sine.inOut',
    repeat: -1,
    yoyo: true,
  });

  return tl;
}

export function nicoJump(nico) {
  const tl = gsap.timeline();
  tl.to(nico.position, { y: 1.5, duration: 0.4, ease: 'power2.out' })
    .to(nico.scale, { y: 0.7, x: 1.2, z: 1.2, duration: 0.2, ease: 'power2.out' }, 0)
    .to(nico.position, { y: 0, duration: 0.4, ease: 'bounce.out' })
    .to(nico.scale, { y: 1.1, x: 0.9, z: 0.9, duration: 0.15, ease: 'power2.out' })
    .to(nico.scale, { y: 1, x: 1, z: 1, duration: 0.2, ease: 'elastic.out(1, 0.5)' });
  return tl;
}

export function nicoSpin(nico) {
  return gsap.to(nico.rotation, {
    y: '+=2*Math.PI',
    duration: 1,
    ease: 'power2.inOut',
  });
}

export function nicoLookAt(nico, target) {
  return lookAt(nico.userData.head, target);
}


// ============================================================
// PAJARITO AZUL (Guía mágico)
// ============================================================

export function createBird() {
  const group = new THREE.Group();
  group.name = 'bird';

  const colors = CONFIG.colors;

  // Cuerpo (esfera)
  const bodyGeo = new THREE.SphereGeometry(0.4, 16, 16);
  bodyGeo.scale(1.2, 0.9, 1);
  const bodyMat = glowMaterial(colors.birdBlue, 0.3);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.castShadow = true;
  group.add(body);

  // Cabeza (esfera pequeña)
  const headGeo = new THREE.SphereGeometry(0.25, 16, 16);
  const headMat = glowMaterial(colors.birdBlue, 0.3);
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.set(0.45, 0.15, 0);
  head.castShadow = true;
  group.add(head);

  // Ojos grandes
  const eyeGeo = new THREE.SphereGeometry(0.08, 12, 12);
  eyeGeo.scale(1, 1.3, 0.4);
  const eyeWhiteMat = matteMaterial(0xFFFFFF);
  const pupilMat = matteMaterial(0x000000);

  const leftEye = new THREE.Mesh(eyeGeo, eyeWhiteMat);
  leftEye.position.set(0.55, 0.2, -0.15);
  const leftPupil = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), pupilMat);
  leftPupil.position.set(0.58, 0.2, -0.18);
  group.add(leftEye, leftPupil);

  const rightEye = new THREE.Mesh(eyeGeo, eyeWhiteMat);
  rightEye.position.set(0.55, 0.2, 0.15);
  const rightPupil = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), pupilMat);
  rightPupil.position.set(0.58, 0.2, 0.18);
  group.add(rightEye, rightPupil);

  // Pico
  const beakGeo = new THREE.ConeGeometry(0.06, 0.18, 6);
  const beakMat = matteMaterial(colors.birdBeak);
  const beak = new THREE.Mesh(beakGeo, beakMat);
  beak.position.set(0.65, 0.15, 0);
  beak.rotation.y = -Math.PI / 2;
  group.add(beak);

  // Alas (planos con forma)
  const wingGeo = new THREE.SphereGeometry(0.3, 16, 16);
  wingGeo.scale(0.3, 1, 0.8);
  const wingMat = new THREE.MeshStandardMaterial({
    color: colors.birdWing,
    transparent: true,
    opacity: 0.8,
    roughness: 0.5,
  });

  const leftWing = new THREE.Mesh(wingGeo, wingMat);
  leftWing.position.set(-0.1, 0.1, -0.35);
  leftWing.rotation.z = -0.3;
  group.add(leftWing);

  const rightWing = new THREE.Mesh(wingGeo, wingMat);
  rightWing.position.set(-0.1, 0.1, 0.35);
  rightWing.rotation.z = 0.3;
  group.add(rightWing);

  // Partículas mágicas alrededor
  const particles = createBirdParticles(group);

  group.userData = { body, head, leftWing, rightWing, leftPupil, rightPupil, particles, leftEye, rightEye };

  // Animaciones idle
  startBirdIdle(group);

  return group;
}

function createBirdParticles(parent) {
  const count = 20;
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 2;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 2;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 2;
    sizes[i] = 0.05 + Math.random() * 0.05;
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  const mat = new THREE.PointsMaterial({
    color: CONFIG.colors.starGold,
    size: 0.1,
    transparent: true,
    opacity: 0.8,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
  });

  const particles = new THREE.Points(geo, mat);
  parent.add(particles);
  return { particles, positions };
}

function startBirdIdle(bird) {
  const { body, leftWing, rightWing, particles } = bird.userData;

  // Flotar
  gsap.to(bird.position, {
    y: '+=0.3',
    duration: 1.5,
    ease: 'sine.inOut',
    repeat: -1,
    yoyo: true,
  });

  // Alas batir
  gsap.to([leftWing.rotation, rightWing.rotation], {
    x: -0.5,
    duration: 0.2,
    ease: 'sine.inOut',
    repeat: -1,
    yoyo: true,
  });

  // Partículas orbitan
  gsap.to(particles.particles.rotation, {
    y: Math.PI * 2,
    duration: 10,
    ease: 'none',
    repeat: -1,
  });

  // Brillo pulsa
  gsap.to(body.material, {
    emissiveIntensity: 0.6,
    duration: 1,
    ease: 'sine.inOut',
    repeat: -1,
    yoyo: true,
  });
}

export function birdFlyTo(bird, targetPos, duration = 2) {
  const { leftWing, rightWing } = bird.userData;

  // Batir alas rápido
  gsap.to([leftWing.rotation, rightWing.rotation], {
    x: -1,
    duration: 0.1,
    repeat: Math.floor(duration * 5),
    yoyo: true,
    ease: 'sine.inOut',
  });

  return gsap.to(bird.position, {
    x: targetPos.x,
    y: targetPos.y,
    z: targetPos.z,
    duration,
    ease: 'power2.inOut',
  });
}

export function birdGlow(bird, intensity = 1) {
  const { body, particles } = bird.userData;
  gsap.to(body.material, { emissiveIntensity: 0.3 * intensity, duration: 0.3 });
  gsap.to(particles.particles.material, { opacity: 0.5 * intensity, duration: 0.3 });
}


// ============================================================
// CONEJO (Amigo)
// ============================================================

export function createBunny() {
  const group = new THREE.Group();
  group.name = 'bunny';

  const colors = CONFIG.colors;

  // Cuerpo
  const bodyGeo = new THREE.CapsuleGeometry(0.5, 0.7, 16, 16);
  const bodyMat = matteMaterial(colors.bunnyWhite);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.9;
  body.castShadow = true;
  group.add(body);

  // Cabeza
  const headGeo = new THREE.SphereGeometry(0.5, 16, 16);
  const headMat = matteMaterial(colors.bunnyWhite);
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.y = 1.55;
  head.castShadow = true;
  group.add(head);

  // Orejas largas (conos altos)
  const earGeo = new THREE.ConeGeometry(0.12, 0.6, 8);
  const earMat = matteMaterial(colors.bunnyWhite);

  const leftEar = new THREE.Mesh(earGeo, earMat);
  leftEar.position.set(-0.18, 1.95, 0);
  leftEar.rotation.x = -0.2;
  group.add(leftEar);

  const rightEar = new THREE.Mesh(earGeo, earMat);
  rightEar.position.set(0.18, 1.95, 0);
  rightEar.rotation.x = -0.2;
  group.add(rightEar);

  // Interior orejas rosa
  const innerEarGeo = new THREE.ConeGeometry(0.06, 0.4, 8);
  const innerEarMat = matteMaterial(colors.bunnyPink);

  const leftInner = new THREE.Mesh(innerEarGeo, innerEarMat);
  leftInner.position.set(-0.18, 1.85, 0.05);
  leftInner.rotation.x = -0.2;
  group.add(leftInner);

  const rightInner = new THREE.Mesh(innerEarGeo, innerEarMat);
  rightInner.position.set(0.18, 1.85, 0.05);
  rightInner.rotation.x = -0.2;
  group.add(rightInner);

  // Ojos
  const eyeGeo = new THREE.SphereGeometry(0.12, 12, 12);
  eyeGeo.scale(1, 1.2, 0.5);
  const eyeWhiteMat = matteMaterial(0xFFFFFF);
  const pupilMat = matteMaterial(0x000000);

  const leftEye = new THREE.Mesh(eyeGeo, eyeWhiteMat);
  leftEye.position.set(-0.15, 1.6, 0.3);
  const leftPupil = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), pupilMat);
  leftPupil.position.set(-0.17, 1.6, 0.33);
  group.add(leftEye, leftPupil);

  const rightEye = new THREE.Mesh(eyeGeo, eyeWhiteMat);
  rightEye.position.set(0.15, 1.6, 0.3);
  const rightPupil = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), pupilMat);
  rightPupil.position.set(0.17, 1.6, 0.33);
  group.add(rightEye, rightPupil);

  // Nariz rosa
  const noseGeo = new THREE.SphereGeometry(0.06, 8, 8);
  const noseMat = matteMaterial(colors.bunnyNose);
  const nose = new THREE.Mesh(noseGeo, noseMat);
  nose.position.set(0, 1.5, 0.4);
  group.add(nose);

  // Colita
  const tailGeo = new THREE.SphereGeometry(0.12, 12, 12);
  const tailMat = matteMaterial(colors.bunnyWhite);
  const tail = new THREE.Mesh(tailGeo, tailMat);
  tail.position.set(0, 0.7, -0.55);
  group.add(tail);

  group.userData = { body, head, leftEar, rightEar, leftPupil, rightPupil, nose, tail };

  // Idle
  gsap.to(bird.position, {
    y: 0.05,
    duration: 2,
    ease: 'sine.inOut',
    repeat: -1,
    yoyo: true,
  });

  // Orejas rebotan
  gsap.to([leftEar.rotation, rightEar.rotation], {
    x: -0.5,
    duration: 2,
    ease: 'sine.inOut',
    repeat: -1,
    yoyo: true,
  });

  return group;
}

export function bunnyLaugh(bunny) {
  const { leftEar, rightEar, body } = bunny.userData;
  const tl = gsap.timeline();
  tl.to([leftEar.rotation, rightEar.rotation], { x: -1, duration: 0.15, ease: 'bounce.out' })
    .to([leftEar.rotation, rightEar.rotation], { x: -0.2, duration: 0.2, ease: 'bounce.out' })
    .to(body.rotation, { z: 0.1, duration: 0.1 })
    .to(body.rotation, { z: -0.1, duration: 0.1 })
    .to(body.rotation, { z: 0, duration: 0.1 });
  return tl;
}

export function bunnyHop(bunny) {
  const tl = gsap.timeline();
  tl.to(bunny.position, { y: 0.8, duration: 0.3, ease: 'power2.out' })
    .to(bunny.scale, { y: 0.7, x: 1.2, z: 1.2, duration: 0.15 }, 0)
    .to(bunny.position, { y: 0, duration: 0.3, ease: 'bounce.out' })
    .to(bunny.scale, { y: 1.1, x: 0.9, z: 0.9, duration: 0.1 })
    .to(bunny.scale, { x: 1, y: 1, z: 1, duration: 0.2, ease: 'elastic.out(1, 0.5)' });
  return tl;
}


// ============================================================
// TORTUGA (Amiga)
// ============================================================

export function createTurtle() {
  const group = new THREE.Group();
  group.name = 'turtle';

  const colors = CONFIG.colors;

  // Caparazón (media esfera achatada)
  const shellGeo = new THREE.SphereGeometry(0.6, 16, 16);
  shellGeo.scale(1.2, 0.5, 1.1);
  const shellMat = matteMaterial(colors.turtleShell);
  const shell = new THREE.Mesh(shellGeo, shellMat);
  shell.position.y = 0.5;
  shell.castShadow = true;
  group.add(shell);

  // Patrón caparazón (hexágonos simples - usamos anillos)
  const ringGeo = new THREE.RingGeometry(0.15, 0.45, 6);
  const ringMat = new THREE.MeshBasicMaterial({
    color: colors.turtleGreen,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.5,
  });
  for (let i = 0; i < 5; i++) {
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.52;
    ring.scale.setScalar(0.3 + i * 0.15);
    shell.add(ring);
  }

  // Cuerpo
  const bodyGeo = new THREE.CapsuleGeometry(0.35, 0.5, 12, 12);
  const bodyMat = matteMaterial(colors.turtleGreen);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.3;
  group.add(body);

  // Cabeza
  const headGeo = new THREE.SphereGeometry(0.25, 12, 12);
  const headMat = matteMaterial(colors.turtleGreen);
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.set(0, 0.3, 0.6);
  group.add(head);

  // Ojos
  const eyeGeo = new THREE.SphereGeometry(0.07, 10, 10);
  const eyeWhiteMat = matteMaterial(0xFFFFFF);
  const pupilMat = matteMaterial(0x000000);

  const leftEye = new THREE.Mesh(eyeGeo, eyeWhiteMat);
  leftEye.position.set(-0.08, 0.35, 0.75);
  const leftPupil = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), pupilMat);
  leftPupil.position.set(-0.09, 0.35, 0.78);
  group.add(leftEye, leftPupil);

  const rightEye = new THREE.Mesh(eyeGeo, eyeWhiteMat);
  rightEye.position.set(0.08, 0.35, 0.75);
  const rightPupil = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), pupilMat);
  rightPupil.position.set(0.09, 0.35, 0.78);
  group.add(rightEye, rightPupil);

  // Patas (4 cilindros)
  const legGeo = new THREE.CapsuleGeometry(0.1, 0.3, 8, 8);
  const legMat = matteMaterial(colors.turtleGreen);
  const legPositions = [
    [-0.3, 0.15, 0.3], [0.3, 0.15, 0.3],
    [-0.3, 0.15, -0.3], [0.3, 0.15, -0.3],
  ];
  const legs = [];
  legPositions.forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(x, y, z);
    group.add(leg);
    legs.push(leg);
  });

  // Colita
  const tailGeo = new THREE.SphereGeometry(0.06, 8, 8);
  const tailMat = matteMaterial(colors.turtleGreen);
  const tail = new THREE.Mesh(tailGeo, tailMat);
  tail.position.set(0, 0.2, -0.6);
  group.add(tail);

  group.userData = { shell, body, head, legs, leftPupil, rightPupil };

  // Idle: cabeza sale/entra
  gsap.to(head.position, {
    z: 0.8,
    duration: 3,
    ease: 'sine.inOut',
    repeat: -1,
    yoyo: true,
  });

  return group;
}

export function turtleSlowWalk(turtle) {
  const { legs } = turtle.userData;
  const tl = gsap.timeline({ repeat: -1 });
  tl.to([legs[0].rotation, legs[3].rotation], { x: -0.3, duration: 1, ease: 'power1.out' }, 0)
    .to([legs[1].rotation, legs[2].rotation], { x: 0.3, duration: 1, ease: 'power1.out' }, 0)
    .to([legs[0].rotation, legs[3].rotation], { x: 0.3, duration: 1, ease: 'power1.in' }, 1)
    .to([legs[1].rotation, legs[2].rotation], { x: -0.3, duration: 1, ease: 'power1.in' }, 1);
  return tl;
}

export function turtleHide(turtle) {
  const { head, legs, tail } = turtle.userData;
  const tl = gsap.timeline();
  tl.to(head.position, { z: 0.3, y: 0.1, duration: 0.3, ease: 'power2.in' })
    .to(legs[0].position, { y: -0.1, duration: 0.2 }, 0)
    .to(legs[1].position, { y: -0.1, duration: 0.2 }, 0)
    .to(legs[2].position, { y: -0.1, duration: 0.2 }, 0)
    .to(legs[3].position, { y: -0.1, duration: 0.2 }, 0);
  return tl;
}

export function turtleShow(turtle) {
  const { head, legs } = turtle.userData;
  const tl = gsap.timeline();
  tl.to(head.position, { z: 0.6, y: 0.3, duration: 0.4, ease: 'bounce.out' })
    .to(legs[0].position, { y: 0.15, duration: 0.3 }, 0)
    .to(legs[1].position, { y: 0.15, duration: 0.3 }, 0)
    .to(legs[2].position, { y: 0.15, duration: 0.3 }, 0)
    .to(legs[3].position, { y: 0.15, duration: 0.3 }, 0);
  return tl;
}


// ============================================================
// ESTRELLA MÁGICA (Regalo)
// ============================================================

export function createMagicStar() {
  const group = new THREE.Group();
  group.name = 'magicStar';

  // Estrella 5 puntas extrudida
  const starShape = new THREE.Shape();
  const spikes = 5;
  const outerR = 0.3;
  const innerR = 0.12;

  for (let i = 0; i < spikes * 2; i++) {
    const angle = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();

  const geo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: 0.03,
    bevelThickness: 0.03,
  });

  const mat = new THREE.MeshStandardMaterial({
    color: CONFIG.colors.starGold,
    emissive: CONFIG.colors.starGold,
    emissiveIntensity: 0.8,
    roughness: 0.2,
    metalness: 0.9,
  });

  const star = new THREE.Mesh(geo, mat);
  star.rotation.x = -Math.PI / 2;
  group.add(star);

  // Glow sprite
  const spriteMat = new THREE.SpriteMaterial({
    color: CONFIG.colors.starGlow,
    transparent: true,
    opacity: 0.9,
  });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(1.5, 1.5, 1.5);
  group.add(sprite);

  // Partículas alrededor
  const particles = createMagicParticles(group, 30, CONFIG.colors.starGold);
  group.userData.particles = particles;

  // Animaciones
  gsap.to(group.rotation, { z: Math.PI * 2, duration: 10, ease: 'none', repeat: -1 });
  gsap.to(group.position, { y: '+=0.2', duration: 1.5, ease: 'sine.inOut', repeat: -1, yoyo: true });
  gsap.to(star.material, { emissiveIntensity: 1.2, duration: 1, ease: 'sine.inOut', repeat: -1, yoyo: true });

  return group;
}

function createMagicParticles(parent, count, color) {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 1.5;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 1.5;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 1.5;
    sizes[i] = 0.04 + Math.random() * 0.06;
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  const mat = new THREE.PointsMaterial({
    color,
    size: 0.08,
    transparent: true,
    opacity: 0.7,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
  });

  const particles = new THREE.Points(geo, mat);
  parent.add(particles);
  return { particles, positions };
}


// ============================================================
// EXPORT DEFAULT
// ============================================================

export default {
  createNico,
  createBird,
  createBunny,
  createTurtle,
  createMagicStar,
  setExpression,
  nicoWalk,
  nicoJump,
  nicoSpin,
  nicoLookAt,
  blink,
  birdFlyTo,
  birdGlow,
  bunnyLaugh,
  bunnyHop,
  turtleSlowWalk,
  turtleHide,
  turtleShow,
};