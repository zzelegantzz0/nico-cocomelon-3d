#!/usr/bin/env node
/**
 * Render Principal - Cocomelon 3D Pipeline
 * Usage: node src/render.js --from  --to  --fps <n> --scale <0-1> --out <dir> [--jpg]
 * Renderiza frames determinísticamente basados solo en tiempo `t` (segundos).
 */

import { parseArgs } from 'node:util';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { createCanvas } from 'canvas';
import * as THREE from 'three';
import { gsap } from 'gsap';

// Importar módulos locales
import * as Core from './three-core.js';
import * as Characters from './characters.js';
import { SONG_STRUCTURE } from './song-data.js';

// ============================================================
// PARSEAR ARGUMENTOS CLI
// ============================================================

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
  console.error('Usage: node src/render.js --from <s> --to <s> --fps <n> --scale <0-1> --out <dir> [--jpg] [--mp4]');
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });

const duration = to - from;
const frameCount = Math.ceil(duration * fps);
const width = Math.round(Core.CONFIG.width * scale);
const height = Math.round(Core.CONFIG.height * scale);

console.log(`🎬 Renderizando ${frameCount} frames (${from}s → ${to}s) @ ${fps}fps, ${width}x${height}`);
console.log(`📁 Output: ${outDir}`);

// ============================================================
// CREAR ESCENA THREE.JS
// ============================================================

const canvas = createCanvas(width, height);
const scene = Core.createScene();
const camera = Core.createCamera();
const renderer = Core.createRenderer(canvas);

// Ajustar cámara para escala
camera.aspect = width / height;
camera.updateProjectionMatrix();

Core.setupLights(scene);

// Suelo
const ground = Core.createGround();
scene.add(ground);

// Skybox
const skybox = Core.createSkybox();
scene.add(skybox);

// Entorno (nubes, flores, árboles)
Core.addClouds(scene, 20);
Core.addFlowers(scene, 80);
Core.addTrees(scene, 15);

// ============================================================
// CREAR PERSONAJES
// ============================================================

const nico = Characters.createNico();
nico.position.set(0, 0, 0);
scene.add(nico);

const bird = Characters.createBird();
bird.position.set(5, 3, 5);
bird.visible = false; // Aparece en verso 3
scene.add(bird);

const bunny = Characters.createBunny();
bunny.position.set(-3, 0, 2);
bunny.visible = false; // Aparece en verso 2
scene.add(bunny);

const turtle = Characters.createTurtle();
turtle.position.set(2, 0, -3);
turtle.visible = false; // Aparece en puente
scene.add(turtle);

let magicStar = null;

// Partículas mágicas globales
let globalParticles = null;

// Texto 3D para kinetic typography
let textSprites = [];

// ============================================================
// FUNCIÓN PRINCIPAL: OBTENER SECCIÓN ACTUAL
// ============================================================

function getCurrentSection(time) {
  for (const section of SONG_STRUCTURE.sections) {
    if (time >= section.start && time < section.end) {
      return section;
    }
  }
  // Si pasó del final, devolver última
  return SONG_STRUCTURE.sections[SONG_STRUCTURE.sections.length - 1];
}

// ============================================================
// ACTUALIZAR ESCENA POR TIEMPO
// ============================================================

function updateScene(time) {
  const section = getCurrentSection(time);
  const sectionTime = time - section.start;

  // ---- CÁMARA ----
  if (section.camera) {
    const targetPos = new THREE.Vector3(...section.camera.position);
    const targetLook = new THREE.Vector3(...section.camera.target);
    camera.position.lerp(targetPos, 0.05);
    camera.lookAt(targetLook);
  }

  // ---- VISIBILIDAD PERSONAJES ----
  // Nico siempre visible
  nico.visible = true;

  // Pajarito
  bird.visible = time >= 82; // verso 3

  // Conejito
  bunny.visible = time >= 52 && time < 214; // verso 2 hasta verso 7

  // Tortuga
  turtle.visible = time >= 100 && time < 214; // puente hasta verso 7

  // Estrella mágica
  if (time >= 182 && time < 198 && !magicStar) { // verso 6
    magicStar = Characters.createMagicStar();
    magicStar.position.set(0, 1.5, 1);
    nico.add(magicStar); // Adjuntar a Nico
  }
  if (magicStar) {
    magicStar.visible = time >= 182 && time < 198;
  }

  // ---- COREOGRAFÍAS ----
  const choreo = section.choreography;
  if (choreo && SONG_STRUCTURE.choreographies[choreo]) {
    SONG_STRUCTURE.choreographies[choreo](nico, bird, bunny, turtle, time);
  }

  // ---- ANIMACIONES ESPECÍFICAS POR SECCIÓN ----
  updateSectionSpecific(section, sectionTime, time);

  // ---- PARTÍCULAS GLOBALES ----
  if (globalParticles) {
    Core.updateMagicParticles(globalParticles, 1/fps);
  }

  // ---- ACTUALIZAR GSAP ----
  gsap.ticker.tick(1/fps);
}

function updateSectionSpecific(section, sectionTime, globalTime) {
  switch (section.id) {
    case 'intro':
      // Título aparece
      if (sectionTime < 2) {
        // Fade in título
      }
      break;

    case 'chorus1':
    case 'chorus2':
    case 'chorus3':
    case 'chorus4':
    case 'chorus5':
    case 'chorus6':
      // Nico baila - bounce ya está en coreografía
      // Mostrar letras en pantalla
      showLyrics(section, sectionTime);
      break;

    case 'verse1':
      // Nico cuenta estrellas con pata
      if (sectionTime > 6 && sectionTime < 10) {
        nico.userData.legs[0].rotation.x = -0.8 * Math.sin(sectionTime * 3);
      }
      showLyrics(section, sectionTime);
      break;

    case 'verse2':
      // Conejito salta, Nico sonríe
      if (sectionTime < 6) {
        Characters.bunnyHop(bunny);
      }
      Characters.setExpression(nico, 'happy');
      showLyrics(section, sectionTime);
      break;

    case 'verse3':
      // Pajarito aparece volando
      if (sectionTime < 6) {
        bird.position.y = 5 - sectionTime * 0.5;
        bird.position.z = 5 - sectionTime * 0.5;
      } else {
        bird.position.set(0, 2.5, 2);
        Characters.birdGlow(bird, 1);
      }
      // Nico camina hacia pajarito
      nico.position.x = Math.min(sectionTime * 0.1, 1);
      showLyrics(section, sectionTime);
      break;

    case 'bridge':
      // Viaje: río (0-4s), mariposas (4-8s), tortuga (8-18s)
      if (sectionTime < 4) {
        // Cruzando río - posición x avanza
        nico.position.x = -3 + sectionTime * 1.5;
        bird.position.x = -3 + sectionTime * 1.5;
      } else if (sectionTime < 8) {
        // Mariposas alrededor
        if (!globalParticles) {
          globalParticles = Core.createMagicParticles(scene, 50, 0xFF69B4);
          globalParticles.particles.position.set(0, 2, 0);
        }
      } else {
        // Ayudar tortuga
        turtle.visible = true;
        turtle.position.set(0, 0, 0);
        if (sectionTime > 12) {
          Characters.turtleShow(turtle);
        }
      }
      showLyrics(section, sectionTime);
      break;

    case 'verse4':
      // Cima montaña - estrellas aparecen masivamente
      if (sectionTime > 8 && sectionTime < 14) {
        // Estrella fugaz
        if (!scene.getObjectByName('shootingStar')) {
          const star = Core.createStar(0, 0, 0, 1);
          star.name = 'shootingStar';
          star.position.set(-20, 20, 0);
          scene.add(star);
          gsap.to(star.position, {
            x: 20,
            y: 5,
            z: -10,
            duration: 3,
            ease: 'power2.in',
            onComplete: () => scene.remove(star),
          });
        }
      }
      showLyrics(section, sectionTime);
      break;

    case 'verse5':
      // Sabiduría - momento íntimo
      Characters.setExpression(nico, 'thinking');
      showLyrics(section, sectionTime);
      break;

    case 'verse6':
      // Regalo estrella
      if (sectionTime > 4 && sectionTime < 8) {
        // Nico recibe estrella
        Characters.setExpression(nico, 'surprised');
      } else if (sectionTime > 8) {
        Characters.setExpression(nico, 'happy');
      }
      showLyrics(section, sectionTime);
      break;

    case 'verse7':
      // Empoderamiento grupal
      Characters.setExpression(nico, 'happy');
      showLyrics(section, sectionTime);
      break;

    case 'outro':
      // Kinetic typography - texto en pantalla
      if (textSprites.length === 0) {
        createOutroText();
      }
      animateOutroText(sectionTime);
      break;

    case 'endcard':
      // Tarjeta final
      if (textSprites.length === 0) {
        createEndCard();
      }
      break;
  }
}

// ============================================================
// LETRAS EN PANTALLA (Kinetic Typography estilo Cocomelon)
// ============================================================

function showLyrics(section, sectionTime) {
  // Limpiar textos anteriores
  textSprites.forEach(s => scene.remove(s));
  textSprites = [];

  if (!section.lyrics) return;

  section.lyrics.forEach((line, i) => {
    if (sectionTime >= line.start - section.start && sectionTime <= line.end - section.start) {
      const sprite = createLyricSprite(line.text, i);
      scene.add(sprite);
      textSprites.push(sprite);
    }
  });
}

function createLyricSprite(text, lineIndex) {
  const canvas = createCanvas(1920, 200);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#000000';
  ctx.font = 'bold 72px "Quicksand", "Nunito Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Contorno negro
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 4;
  ctx.strokeText(text, canvas.width/2, canvas.height/2);
  // Relleno amarillo
  ctx.fillStyle = '#FFD700';
  ctx.fillText(text, canvas.width/2, canvas.height/2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;

  const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(8, 0.8, 1);
  sprite.position.set(0, 3 - lineIndex * 1.2, -3);

  return sprite;
}

function createOutroText() {
  const lines = [
    'Nunca dejes de soñar',
    'Los sueños más grandes',
    'Comienzan con una pequeña ilusión',
    'Y un corazón que nunca se rinde',
  ];

  lines.forEach((text, i) => {
    const canvas = createCanvas(1920, 150);
    const ctx = canvas.getContext('2d');

    // Gradiente
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
    gradient.addColorStop(0, '#FF6B00');
    gradient.addColorStop(0.5, '#FFD700');
    gradient.addColorStop(1, '#FF1493');

    ctx.font = 'bold 64px "Caveat Brush", "Permanent Marker", cursive';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = gradient;
    ctx.fillText(text, canvas.width/2, canvas.height/2);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;

    const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true, opacity: 0 });
    const sprite = new THREE.Sprite(spriteMat);
    sprite.scale.set(10, 0.8, 1);
    sprite.position.set(0, 1 - i * 1.2, -3);
    sprite.userData = { targetOpacity: 1, delay: i * 0.8 };

    scene.add(sprite);
    textSprites.push(sprite);
  });
}

function animateOutroText(sectionTime) {
  textSprites.forEach((sprite, i) => {
    const delay = sprite.userData.delay;
    if (sectionTime > delay) {
      const progress = Math.min((sectionTime - delay) / 0.5, 1);
      sprite.material.opacity = progress * sprite.userData.targetOpacity;
      sprite.scale.y = 0.8 + 0.2 * (1 - progress); // Efecto pop
    }
  });
}

function createEndCard() {
  textSprites.forEach(s => scene.remove(s));
  textSprites = [];

  // Botón SUSCRÍBETE
  const canvas = createCanvas(600, 150);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FF0000';
  ctx.beginPath();
  ctx.roundRect(0, 0, 600, 150, 30);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 64px "Quicksand", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SUSCRÍBETE', 300, 75);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;

  const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(5, 1.25, 1);
  sprite.position.set(0, -1, -3);
  sprite.userData = { pulse: true };

  scene.add(sprite);
  textSprites.push(sprite);
}

// ============================================================
// RENDER LOOP
// ============================================================

console.log('🎥 Iniciando render loop...');
const t0 = Date.now();

for (let i = 0; i < frameCount; i++) {
  const t = from + i / fps;

  // Actualizar escena
  updateScene(t);

  // Render
  renderer.render(scene, camera);

  // Guardar frame
  const frameName = String(i).padStart(5, '0') + (useJpg ? '.jpg' : '.png');
  const buffer = useJpg
    ? canvas.toBuffer('image/jpeg', { quality: 0.92 })
    : canvas.toBuffer('image/png');

  writeFileSync(join(outDir, frameName), buffer);

  // Progress
  if (i % Math.max(1, Math.floor(frameCount / 20)) === 0) {
    const pct = ((i + 1) / frameCount * 100).toFixed(1);
    const elapsed = (Date.now() - t0) / 1000;
    const eta = elapsed / (i + 1) * (frameCount - i - 1);
    console.log(`  ${pct}% | frame ${i+1}/${frameCount} | ${elapsed.toFixed(1)}s elapsed | ETA: ${eta.toFixed(1)}s`);
  }
}

const totalTime = (Date.now() - t0) / 1000;
console.log(`✅ Render completo: ${frameCount} frames en ${totalTime.toFixed(1)}s`);

if (makeMp4) {
  console.log('🎞️ Generando MP4...');
  const { spawnSync } = await import('node:child_process');
  const mp4Path = join(outDir, `../final_${from}-${to}.mp4`);
  const result = spawnSync('ffmpeg', [
    '-v', 'error', '-y',
    '-framerate', String(fps),
    '-i', join(outDir, '%05d.' + (useJpg ? 'jpg' : 'png')),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
    '-pix_fmt', 'yuv420p', '-r', '30',
    '-movflags', '+faststart',
    mp4Path
  ], { stdio: 'inherit' });

  if (result.status === 0) {
    console.log(`✅ MP4 generado: ${mp4Path}`);
  } else {
    console.error('❌ Error generando MP4');
  }
}