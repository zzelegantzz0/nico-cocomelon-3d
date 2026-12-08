#!/usr/bin/env node
/**
 * Render Three.js headless usando node-canvas con polyfill HTMLCanvasElement
 * Usage: node src/render-headless.js --from  --to  --fps <n> --scale <0-1> --out <dir> [--jpg]
 */

// ============================================================
// POLYFILL DEBE CARGARSE PRIMERO (antes de Three.js)
// ============================================================
import './polyfill.js';

// ============================================================
// PARSEAR ARGUMENTOS
// ============================================================

import { parseArgs } from 'node:util';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const { values } = parseArgs({
  args: process.argv.slice(2),
  options: {
    from: { type: 'string', short: 'f' },
    to: { type: 'string', short: 't' },
    fps: { type: 'string', short: 'r' },
    scale: { type: 'string', short: 's' },
    out: { type: 'string', short: 'o' },
    jpg: { type: 'boolean' },
    mp4: { type: 'boolean' },
  },
  strict: true,
  allowPositionals: true,
});

const from = parseFloat(values.from);
const to = parseFloat(values.to);
const fps = parseInt(values.fps, 10);
const scale = parseFloat(values.scale);
const outDir = values.out;
const useJpg = values.jpg;
const makeMp4 = values.mp4;

if (isNaN(from) || isNaN(to) || isNaN(fps) || isNaN(scale) || !outDir) {
  console.error('Usage: node src/render-headless.js --from  --to  --fps <n> --scale <0-1> --out <dir> [--jpg] [--mp4]');
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });

const duration = to - from;
const frameCount = Math.ceil(duration * fps);
const width = Math.round(1920 * scale);
const height = Math.round(1080 * scale);

console.log(`🎬 Renderizando ${frameCount} frames (${from}s → ${to}s) @ ${fps}fps, ${width}x${height}`);
console.log(`📁 Output: ${outDir}`);

// ============================================================
// IMPORTAR THREE.JS Y MÓDULOS (después del polyfill)
// ============================================================

import * as THREE from 'three';
import { gsap } from 'gsap';
import * as Core from './three-core.js';
import * as Characters from './characters.js';
import { SONG_STRUCTURE } from './song-data.js';

// ============================================================
// CREAR ESCENA THREE.JS
// ============================================================

const canvas = global.createCanvas(width, height);
const scene = Core.createScene();
const camera = Core.createCamera();
const renderer = Core.createRenderer(canvas);

camera.aspect = width / height;
camera.updateProjectionMatrix();

Core.setupLights(scene);
scene.add(Core.createGround());
scene.add(Core.createSkybox());

// Entorno
Core.addClouds(scene, 20);
Core.addFlowers(scene, 80);
Core.addTrees(scene, 15);

// Personajes
const nico = Characters.createNico();
nico.position.set(0, 0, 0);
scene.add(nico);

const bird = Characters.createBird();
bird.position.set(5, 3, 5);
bird.visible = false;
scene.add(bird);

const bunny = Characters.createBunny();
bunny.position.set(-3, 0, 2);
bunny.visible = false;
scene.add(bunny);

const turtle = Characters.createTurtle();
turtle.position.set(2, 0, -3);
turtle.visible = false;
scene.add(turtle);

let magicStar = null;
let globalParticles = null;
const textSprites = [];

// ============================================================
// FUNCIONES DE ANIMACIÓN
// ============================================================

function getCurrentSection(time) {
  for (const section of SONG_STRUCTURE.sections) {
    if (time >= section.start && time < section.end) return section;
  }
  return SONG_STRUCTURE.sections[SONG_STRUCTURE.sections.length - 1];
}

function updateScene(time) {
  const section = getCurrentSection(time);
  const sectionTime = time - section.start;

  // Cámara
  if (section.camera) {
    const targetPos = new THREE.Vector3(...section.camera.position);
    const targetLook = new THREE.Vector3(...section.camera.target);
    camera.position.lerp(targetPos, 0.05);
    camera.lookAt(targetLook);
  }

  // Visibilidad
  nico.visible = true;
  bird.visible = time >= 82;
  bunny.visible = time >= 52 && time < 214;
  turtle.visible = time >= 100 && time < 214;
  if (magicStar) magicStar.visible = time >= 182 && time < 198;

  // Coreografías estribillos
  if (section.id.startsWith('chorus')) {
    const bounce = 0.15 * Math.sin(time * 4 * Math.PI);
    nico.position.y = bounce;
    if (bunny.visible) bunny.position.y = bounce;
    if (bird.visible) bird.position.y = 2.5 + bounce;
  }

  // Lógica por sección
  switch (section.id) {
    case 'verse1':
      if (sectionTime > 6 && sectionTime < 10) {
        nico.userData.legs[0].rotation.x = -0.8 * Math.sin(sectionTime * 3);
      }
      break;
    case 'verse2':
      if (sectionTime < 6) {
        bunny.position.y = 0.5;
        gsap.to(bunny.position, { y: 0, duration: 0.3, ease: 'bounce.out' });
      }
      Characters.setExpression(nico, 'happy');
      break;
    case 'verse3':
      if (sectionTime < 6) {
        bird.position.y = 5 - sectionTime * 0.5;
        bird.position.z = 5 - sectionTime * 0.5;
        bird.visible = true;
      } else {
        bird.position.set(0, 2.5, 2);
        bird.userData.body.material.emissiveIntensity = 0.6;
      }
      nico.position.x = Math.min(sectionTime * 0.1, 1);
      if (nico.userData.head) nico.userData.head.lookAt(bird.position);
      break;
    case 'bridge':
      if (sectionTime < 4) {
        nico.position.x = -3 + sectionTime * 1.5;
        bird.position.x = -3 + sectionTime * 1.5;
      } else if (sectionTime < 8) {
        if (!globalParticles) globalParticles = Core.createMagicParticles(scene, 50, 0xFF69B4);
      } else {
        turtle.visible = true;
        turtle.position.set(0, 0, 0);
        if (sectionTime > 12) {
          gsap.to(turtle.userData.head.position, { z: 0.8, duration: 0.4, ease: 'bounce.out' });
          turtle.userData.legs.forEach(leg => gsap.to(leg.position, { y: 0.15, duration: 0.3 }));
        }
      }
      break;
    case 'verse5':
      Characters.setExpression(nico, 'thinking');
      break;
    case 'verse6':
      if (sectionTime > 4 && sectionTime < 8) Characters.setExpression(nico, 'surprised');
      else if (sectionTime > 8) Characters.setExpression(nico, 'happy');
      break;
    case 'verse7':
      Characters.setExpression(nico, 'happy');
      break;
  }

  // Actualizar partículas
  if (globalParticles) Core.updateMagicParticles(globalParticles, 1/fps);
  if (bird.userData?.particles) Core.updateMagicParticles(bird.userData.particles, 1/fps);

  // GSAP tick
  gsap.ticker.tick(1/fps);
}

// ============================================================
// RENDER LOOP
// ============================================================

console.log('🎥 Iniciando render loop...');
const t0 = Date.now();

for (let i = 0; i < frameCount; i++) {
  const t = from + i / fps;

  updateScene(t);
  renderer.render(scene, camera);

  const frameName = String(i).padStart(5, '0') + (useJpg ? '.jpg' : '.png');
  const buffer = useJpg ? canvas.toBuffer('image/jpeg', { quality: 0.92 }) : canvas.toBuffer('image/png');
  writeFileSync(join(outDir, frameName), buffer);

  if (i % Math.max(1, Math.floor(frameCount / 20)) === 0) {
    const pct = ((i + 1) / frameCount * 100).toFixed(1);
    const elapsed = (Date.now() - t0) / 1000;
    const eta = elapsed / (i + 1) * (frameCount - i - 1);
    console.log(`  ${pct}% | frame ${i+1}/${frameCount} | ${elapsed.toFixed(1)}s elapsed | ETA: ${eta.toFixed(1)}s`);
  }
}

const totalTime = (Date.now() - t0) / 1000;
console.log(`✅ Render completo: ${frameCount} frames en ${totalTime.toFixed(1)}s`);