#!/usr/bin/env node
/**
 * Render Shorts 9:16 (1080x1920) - Versión vertical condensada 30-45s
 * Usage: node src/render-shorts.js --from  --to  --fps <n> --out <dir> [--jpg] [--mp4]
 */

import { parseArgs } from 'node:util';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createCanvas } from 'canvas';
import { gsap } from 'gsap';
import { SONG_STRUCTURE } from './song-data.js';
import * as C2D from './cocomelon-2d.js';

const { values } = parseArgs({
  args: process.argv.slice(2),
  options: {
    from: { type: 'string', short: 'f' },
    to: { type: 'string', short: 't' },
    fps: { type: 'string', short: 'r' },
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
const outDir = values.out;
const useJpg = values.jpg;
const makeMp4 = values.mp4;

// SHORTS 9:16
const width = 1080;
const height = 1920;

if (isNaN(from) || isNaN(to) || isNaN(fps) || !outDir) {
  console.error('Usage: node src/render-shorts.js --from  --to  --fps <n> --out <dir> [--jpg] [--mp4]');
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });

const duration = to - from;
const frameCount = Math.ceil(duration * fps);

console.log(`🎬 Renderizando SHORTS 9:16 ${frameCount} frames (${from}s → ${to}s) @ ${fps}fps, ${width}x${height}`);
console.log(`📁 Output: ${outDir}`);

const canvas = createCanvas(width, height);
const ctx = canvas.getContext('2d');

let globalTime = 0;
let shootingStar = null;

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

  animState.nico.visible = true;
  animState.bird.visible = time >= 82;
  animState.bunny.visible = time >= 52 && time < 214;
  animState.turtle.visible = time >= 100 && time < 214;
  animState.magicStar.visible = time >= 182 && time < 198;

  animState.nico.legPhase = time * 4;

  if (animState.bird.visible) {
    animState.bird.wingPhase = time * 10;
    animState.bird.glow = 1 + 0.3 * Math.sin(time * 2);
  }

  if (animState.bunny.visible) {
    animState.bunny.earPhase = time * 3;
  }

  if (animState.turtle.visible) {
    animState.turtle.headExtend = Math.sin(time * 0.5) * 0.5 + 0.5;
  }

  if (animState.magicStar.visible) {
    animState.magicStar.rotation += Math.PI / 180;
    animState.magicStar.pulse = 1 + 0.1 * Math.sin(time * 4);
  }

  switch (section.id) {
    case 'verse1':
      animState.nico.expression = sectionTime > 6 && sectionTime < 10 ? 'excited' : 'happy';
      break;
    case 'verse2':
      if (sectionTime < 6) animState.bunny.hop = 30 * Math.sin(sectionTime * 4);
      animState.nico.expression = 'happy';
      break;
    case 'verse3':
      if (sectionTime < 6) { animState.bird.visible = true; animState.bird.glow = 2; }
      else animState.bird.glow = 1.5;
      animState.nico.expression = 'surprised';
      animState.nico.lookAt = { x: width/2, y: height * 0.3 };
      break;
    case 'bridge':
      if (sectionTime < 4) {}
      else if (sectionTime < 8) {
        if (!animState.globalParticles) {
          animState.globalParticles = [];
          for (let i = 0; i < 30; i++) {
            animState.globalParticles.push({
              x: Math.random() * width,
              y: Math.random() * height,
              vx: (Math.random() - 0.5) * 2,
              vy: -1 - Math.random() * 2,
              size: 4 + Math.random() * 4,
              color: ['#FF69B4', '#FFD700', '#FF4500', '#FFFFFF', '#87CEEB'][Math.floor(Math.random() * 5)],
              life: 1,
            });
          }
        }
      } else {
        animState.turtle.visible = true;
        if (sectionTime > 12) animState.turtle.headExtend = 1;
      }
      break;
    case 'verse4':
      if (sectionTime > 8 && sectionTime < 14 && !shootingStar) {
        shootingStar = { x: -100, y: height * 0.2, vx: 300, vy: -50, life: 1 };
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
      animState.nico.lookAt = { x: width/2, y: height * 0.2 };
      break;
    case 'verse6':
      animState.nico.expression = sectionTime > 4 && sectionTime < 8 ? 'surprised' : 'happy';
      break;
    case 'verse7':
      animState.nico.expression = 'happy';
      break;
  }

  if (section.id.startsWith('chorus')) {
    const bounceAmount = 20 * Math.sin(time * 4 * Math.PI);
    animState.nico.bounce = bounceAmount;
    if (animState.bunny.visible) animState.bunny.hop = bounceAmount;
    if (animState.bird.visible) animState.bird.glow = 1.5;
  } else {
    animState.nico.bounce = 0;
  }

  if (animState.globalParticles) {
    animState.globalParticles.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.life -= 1 / (fps * 5);
    });
    animState.globalParticles = animState.globalParticles.filter(p => p.life > 0 && p.y > -50);
    if (animState.globalParticles.length === 0) animState.globalParticles = null;
  }

  gsap.ticker.tick(1/fps);
}

function renderFrame(time) {
  updateAnimations(time);
  const section = getCurrentSection(time);
  const sectionTime = time - section.start;

  ctx.clearRect(0, 0, width, height);

  // Fondo vertical adaptado
  const isNight = time > 132 && time < 180;
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  if (isNight) {
    gradient.addColorStop(0, '#1A1A2E');
    gradient.addColorStop(0.5, '#2D3A4A');
    gradient.addColorStop(1, '#6B8E5A');
  } else {
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(0.3, '#E0F7FF');
    gradient.addColorStop(0.7, '#7CFC00');
    gradient.addColorStop(1, '#32CD32');
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Suelo (abajo)
  const groundY = height * 0.85;
  const groundGradient = ctx.createLinearGradient(0, groundY, 0, height);
  groundGradient.addColorStop(0, '#7CFC00');
  groundGradient.addColorStop(1, '#32CD32');
  ctx.fillStyle = groundGradient;
  ctx.fillRect(0, groundY, width, height - groundY);

  // Nubes (en la parte superior)
  const cloudOffset = (time * 3) % (width + 200);
  for (let i = 0; i < 4; i++) {
    const cx = (i * 300 + cloudOffset) % (width + 200) - 100;
    const cy = 150 + i * 200;
    C2D.drawCloud(ctx, cx, cy, 1 + i * 0.15);
  }

  // Partículas globales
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
    ctx.restore();
  }

  // PERSONAJES - Posicionados para vertical
  const centerX = width / 2;
  // groundY ya definido arriba

  // Nico (centro abajo)
  if (animState.nico.visible) {
    C2D.drawNico(ctx, {
      x: centerX,
      y: groundY,
      scale: 1.5,
      bounce: animState.nico.bounce,
      squash: animState.nico.squash,
      expression: animState.nico.expression,
      lookAt: animState.nico.lookAt,
      legPhase: animState.nico.legPhase,
    });
  }

  // Pájaro (arriba de Nico)
  if (animState.bird.visible) {
    C2D.drawBird(ctx, {
      x: centerX,
      y: groundY - 300,
      scale: 1.2,
      wingPhase: animState.bird.wingPhase,
      glow: animState.bird.glow,
    });
  }

  // Conejo (izquierda)
  if (animState.bunny.visible) {
    C2D.drawBunny(ctx, {
      x: centerX - 200,
      y: groundY,
      scale: 1.2,
      hop: animState.bunny.hop,
      earPhase: animState.bunny.earPhase,
    });
  }

  // Tortuga (derecha)
  if (animState.turtle.visible) {
    C2D.drawTurtle(ctx, {
      x: centerX + 200,
      y: groundY,
      scale: 1.2,
      headExtend: animState.turtle.headExtend,
    });
  }

  // Estrella mágica
  if (animState.magicStar.visible) {
    C2D.drawMagicStar(ctx, {
      x: centerX + 100,
      y: groundY - 150,
      scale: 1.2,
      rotation: animState.magicStar.rotation,
      pulse: animState.magicStar.pulse,
    });
  }

  // TEXTOS - Adaptados para vertical (zona segura central)
  const safeTop = 200;
  const safeBottom = height - 350;

  if (section.lyrics) {
    section.lyrics.forEach((line, i) => {
      const lineProgress = Math.min(Math.max((sectionTime - (line.s - section.start)) / 0.5, 0), 1);
      const y = safeTop + 150 + i * 140;
      C2D.drawKineticText(ctx, line.text, centerX, y, {
        fontSize: 56,
        appearProgress: lineProgress,
        bounceProgress: sectionTime,
        wordCount: section.lyrics.length,
        wordIndex: i,
      });
    });
  }

  // Outro
  if (section.id === 'outro') {
    const lines = [
      'Nunca dejes de soñar',
      'Los sueños más grandes',
      'Comienzan con una pequeña ilusión',
      'Y un corazón que nunca se rinde',
    ];
    lines.forEach((text, i) => {
      const delay = i * 0.8;
      const progress = Math.min(Math.max((sectionTime - delay) / 0.5, 0), 1);
      if (progress > 0) {
        const y = safeTop + 200 + i * 160;
        const isKeyword = ['soñar', 'grandes', 'ilusión', 'corazón', 'rinde'].some(k => text.includes(k));
        C2D.drawKineticText(ctx, text, centerX, y, {
          fontSize: 52,
          appearProgress: progress,
          bounceProgress: sectionTime,
          isKeyword,
          color: isKeyword ? '#FFD700' : '#FFFFFF',
          strokeColor: isKeyword ? '#FF6B00' : '#000000',
        });
      }
    });
  }

  // End card / CTA
  if (section.id === 'endcard') {
    const btnW = 500, btnH = 120;
    const btnX = centerX - btnW / 2;
    const btnY = safeBottom - 150;
    const pulse = 1 + 0.1 * Math.sin(Date.now() * 0.005);

    ctx.save();
    ctx.translate(centerX, btnY + btnH / 2);
    ctx.scale(pulse, pulse);
    ctx.translate(-centerX, -btnY - btnH / 2);

    const gradient = ctx.createLinearGradient(btnX, btnY, btnX + btnW, btnY + btnH);
    gradient.addColorStop(0, '#FF0000');
    gradient.addColorStop(1, '#CC0000');
    ctx.fillStyle = gradient;
    C2D.drawRoundedRect(ctx, btnX, btnY, btnW, btnH, 40);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 60px "Quicksand", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SUSCRÍBETE', centerX, btnY + btnH / 2);

    ctx.fillStyle = '#FFFF00';
    ctx.beginPath();
    ctx.moveTo(centerX + 180, btnY + btnH / 2);
    ctx.lineTo(centerX + 240, btnY + btnH / 2 - 20);
    ctx.lineTo(centerX + 240, btnY + btnH / 2 + 20);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
}

console.log(`🎬 Renderizando SHORTS 9:16 ${frameCount} frames (${from}s → ${to}s) @ ${fps}fps, ${width}x${height}`);
console.log(`📁 Output: ${outDir}`);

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
console.log(`✅ Render SHORTS completo: ${frameCount} frames en ${totalTime.toFixed(1)}s`);

if (makeMp4) {
  console.log('🎞️ Generando MP4...');
  const mp4Path = join(outDir, `../shorts_${from}-${to}.mp4`);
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
    console.log(`✅ Shorts MP4 generado: ${mp4Path}`);
  } else {
    console.error('❌ Error generando MP4');
  }
}