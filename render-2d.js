#!/usr/bin/env node
/**
 * Render 2D Cocomelon Style - Pipeline Canvas 2D nativo
 * Usage: node src/render-2d.js --from  --to  --fps <n> --scale <0-1> --out <dir> [--jpg] [--mp4]
 */

import { parseArgs } from 'node:util';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createCanvas } from 'canvas';
import { gsap } from 'gsap';
import { SONG_STRUCTURE } from './song-data.js';
import * as C2D from './cocomelon-2d.js';

// ============================================================
// PARSEAR ARGUMENTOS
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
  console.error('Usage: node src/render-2d.js --from  --to  --fps <n> --scale <0-1> --out <dir> [--jpg] [--mp4]');
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });

const duration = to - from;
const frameCount = Math.ceil(duration * fps);
const width = Math.round(1920 * scale);
const height = Math.round(1080 * scale);

console.log(`🎬 Renderizando 2D Cocomelon ${frameCount} frames (${from}s → ${to}s) @ ${fps}fps, ${width}x${height}`);
console.log(`📁 Output: ${outDir}`);

// ============================================================
// CREAR CANVAS
// ============================================================

const canvas = createCanvas(width, height);
const ctx = canvas.getContext('2d');

// ============================================================
// ESTADO DE ANIMACIÓN
// ============================================================

let globalTime = 0;
let shootingStar = null;

// Fases de animación por personaje
const animState = {
  nico: { bounce: 0, squash: 1, expression: 'happy', legPhase: 0, lookAt: null },
  bird: { wingPhase: 0, glow: 1, visible: false },
  bunny: { hop: 0, earPhase: 0, visible: false },
  turtle: { headExtend: 0, visible: false },
  magicStar: { rotation: 0, pulse: 1, visible: false },
  globalParticles: null,
};

function getCurrentSection(time) {
  for (const section of SONG_STRUCTURE.sections) {
    if (time >= section.start && time < section.end) return section;
  }
  return SONG_STRUCTURE.sections[SONG_STRUCTURE.sections.length - 1];
}

function updateAnimations(time) {
  globalTime = time;
  const section = getCurrentSection(time);
  const sectionTime = time - section.start;

  // ---- VISIBILIDAD ----
  animState.nico.visible = true;
  animState.bird.visible = time >= 82;
  animState.bunny.visible = time >= 52 && time < 214;
  animState.turtle.visible = time >= 100 && time < 214;
  animState.magicStar.visible = time >= 182 && time < 198;

  // ---- BUCLES IDLE ----
  // Nico respiración + cola
  animState.nico.legPhase = time * 4;

  // Pájaro alas
  if (animState.bird.visible) {
    animState.bird.wingPhase = time * 10;
    animState.bird.glow = 1 + 0.3 * Math.sin(time * 2);
  }

  // Conejo orejas
  if (animState.bunny.visible) {
    animState.bunny.earPhase = time * 3;
  }

  // Tortuga
  if (animState.turtle.visible) {
    animState.turtle.headExtend = Math.sin(time * 0.5) * 0.5 + 0.5;
  }

  // Estrella mágica
  if (animState.magicStar.visible) {
    animState.magicStar.rotation += Math.PI / 180; // 1 grado por frame
    animState.magicStar.pulse = 1 + 0.1 * Math.sin(time * 4);
  }

  // ---- LÓGICA POR SECCIÓN ----
  switch (section.id) {
    case 'verse1':
      // Nico cuenta estrellas con pata
      if (sectionTime > 6 && sectionTime < 10) {
        animState.nico.expression = 'excited';
      } else {
        animState.nico.expression = 'happy';
      }
      break;

    case 'verse2':
      // Conejito salta
      if (sectionTime < 6) {
        animState.bunny.hop = 30 * Math.sin(sectionTime * 4);
      }
      animState.nico.expression = 'happy';
      break;

    case 'verse3':
      // Pajarito aparece volando
      if (sectionTime < 6) {
        animState.bird.visible = true;
        animState.bird.glow = 2;
      } else {
        animState.bird.glow = 1.5;
      }
      animState.nico.expression = 'surprised';
      animState.nico.lookAt = { x: 400, y: 200 };
      break;

    case 'bridge':
      // Viaje: caminan
      if (sectionTime < 4) {
        // Caminando hacia la derecha
      } else if (sectionTime < 8) {
        // Mariposas - partículas
        if (!animState.globalParticles) {
          animState.globalParticles = [];
          for (let i = 0; i < 30; i++) {
            animState.globalParticles.push({
              x: Math.random() * 1920,
              y: Math.random() * 1080,
              vx: (Math.random() - 0.5) * 2,
              vy: -1 - Math.random() * 2,
              size: 4 + Math.random() * 4,
              color: ['#FF69B4', '#FFD700', '#FF4500', '#FFFFFF', '#87CEEB'][Math.floor(Math.random() * 5)],
              life: 1,
            });
          }
        }
      } else {
        // Tortuga aparece
        animState.turtle.visible = true;
        if (sectionTime > 12) {
          animState.turtle.headExtend = 1;
        }
      }
      break;

    case 'verse4':
      // Estrella fugaz
      if (sectionTime > 8 && sectionTime < 14 && !shootingStar) {
        shootingStar = {
          x: -200,
          y: 200,
          vx: 400,
          vy: -100,
          life: 1,
        };
      }
      if (shootingStar) {
        shootingStar.x += shootingStar.vx / fps;
        shootingStar.y += shootingStar.vy / fps;
        shootingStar.life -= 1 / (fps * 3);
        if (shootingStar.life <= 0) shootingStar = null;
      }
      break;

    case 'verse5':
      animState.nico.expression = 'thinking';
      animState.nico.lookAt = { x: 400, y: 100 };
      break;

    case 'verse6':
      // Regalo estrella
      if (sectionTime > 4 && sectionTime < 8) {
        animState.nico.expression = 'surprised';
      } else if (sectionTime > 8) {
        animState.nico.expression = 'happy';
      }
      break;

    case 'verse7':
      animState.nico.expression = 'happy';
      break;

    case 'outro':
      animState.nico.expression = 'happy';
      animState.nico.lookAt = { x: 960, y: 540 };
      break;

    default:
      animState.nico.expression = 'happy';
      animState.nico.lookAt = null;
  }

  // ---- ESTRIBILLOS: Bounce sincronizado ----
  if (section.id.startsWith('chorus')) {
    const bounceAmount = 15 * Math.sin(time * 4 * Math.PI);
    animState.nico.bounce = bounceAmount;
    if (animState.bunny.visible) animState.bunny.hop = bounceAmount;
    if (animState.bird.visible) animState.bird.glow = 1.5;
  } else {
    animState.nico.bounce = 0;
  }

  // ---- PARTÍCULAS GLOBALES ----
  if (animState.globalParticles) {
    animState.globalParticles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.05; // gravedad
      p.life -= 1 / (fps * 5);
    });
    animState.globalParticles = animState.globalParticles.filter(p => p.life > 0 && p.y > -50);
    if (animState.globalParticles.length === 0) animState.globalParticles = null;
  }

  // GSAP tick para easings
  gsap.ticker.tick(1/fps);
}

function renderFrame(time) {
  updateAnimations(time);
  const section = getCurrentSection(time);

  // Limpiar
  ctx.clearRect(0, 0, width, height);

  // Fondo
  C2D.drawBackground(ctx, width, height, time, section);

  // Partículas globales (mariposas, etc.)
  if (animState.globalParticles) {
    animState.globalParticles.forEach(p => {
      ctx.fillStyle = p.color + Math.floor(p.life * 255).toString(16).padStart(2, '0');
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // Estrella fugaz
  if (shootingStar) {
    ctx.save();
    ctx.translate(shootingStar.x, shootingStar.y);
    ctx.rotate(-Math.PI / 4);
    C2D.drawStar(ctx, 0, 0, 30 * shootingStar.life, '#FFD700');
    // Estela
    const gradient = ctx.createLinearGradient(-100, 0, 0, 0);
    C2D.COCO_COLORS.rainbow.forEach((c, i) => {
      gradient.addColorStop(i / 6, c + Math.floor(shootingStar.life * 200).toString(16).padStart(2, '0'));
    });
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 5 * shootingStar.life;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-100 * shootingStar.life, 0);
    ctx.stroke();
    ctx.restore();
  }

  // ---- PERSONAJES ----
  const centerX = width / 2;
  const groundY = height * 0.75;

  // Nico (centro)
  if (animState.nico.visible) {
    C2D.drawNico(ctx, {
      x: centerX,
      y: groundY,
      scale: 1.2,
      bounce: animState.nico.bounce,
      squash: animState.nico.squash,
      expression: animState.nico.expression,
      lookAt: animState.nico.lookAt,
      legPhase: animState.nico.legPhase,
    });
  }

  // Pájaro (cerca de Nico)
  if (animState.bird.visible) {
    C2D.drawBird(ctx, {
      x: centerX + 150,
      y: groundY - 180,
      scale: 1,
      wingPhase: animState.bird.wingPhase,
      glow: animState.bird.glow,
    });
  }

  // Conejo (izquierda)
  if (animState.bunny.visible) {
    C2D.drawBunny(ctx, {
      x: centerX - 300,
      y: groundY,
      scale: 1,
      hop: animState.bunny.hop,
      earPhase: animState.bunny.earPhase,
    });
  }

  // Tortuga (derecha)
  if (animState.turtle.visible) {
    C2D.drawTurtle(ctx, {
      x: centerX + 300,
      y: groundY,
      scale: 1,
      headExtend: animState.turtle.headExtend,
    });
  }

  // Estrella mágica (en mano de Nico)
  if (animState.magicStar.visible) {
    C2D.drawMagicStar(ctx, {
      x: centerX + 80,
      y: groundY - 120,
      scale: 1,
      rotation: animState.magicStar.rotation,
      pulse: animState.magicStar.pulse,
    });
  }

  // ---- TEXTOS ----
  // Letras durante secciones
  if (section.lyrics) {
    C2D.drawLyrics(ctx, section.lyrics, width, height, time, section);
  }

  // Outro
  if (section.id === 'outro') {
    const sectionTime = time - section.start;
    C2D.drawOutroText(ctx, width, height, sectionTime);
  }

  // End card
  if (section.id === 'endcard') {
    C2D.drawEndCard(ctx, width, height);
  }
}

// ============================================================
// RENDER LOOP
// ============================================================

console.log('🎥 Iniciando render 2D loop...');
const t0 = Date.now();

for (let i = 0; i < frameCount; i++) {
  const t = from + i / fps;

  renderFrame(t);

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
console.log(`✅ Render 2D completo: ${frameCount} frames en ${totalTime.toFixed(1)}s`);

if (makeMp4) {
  console.log('🎞️ Generando MP4...');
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