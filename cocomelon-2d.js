/**
 * Cocomelon 2D Style Renderer - Pipeline Canvas 2D funcional
 * Colores primarios, formas geométricas, bounce, squash&stretch, kinetic typography
 */

import { createCanvas } from 'canvas';
import { gsap } from 'gsap';
import { SONG_STRUCTURE } from './song-data.js';

// ============================================================
// COLORES COCOMELON (primarios saturados)
// ============================================================

export const COCO_COLORS = {
  // Primarios
  red: '#FF0000',
  blue: '#0000FF',
  yellow: '#FFFF00',
  green: '#00FF00',
  orange: '#FF8C00',
  pink: '#FF1493',
  purple: '#8A2BE2',

  // Fondos
  skyBlue: '#87CEEB',
  skyLight: '#E0F7FF',
  grassGreen: '#7CFC00',
  grassDark: '#32CD32',

  // Personajes
  nicoOrange: '#FF6B00',
  nicoBelly: '#FFF8DC',
  birdBlue: '#00BFFF',
  birdGlow: '#FFFF00',
  bunnyWhite: '#FFFFFF',
  bunnyPink: '#FF69B4',
  turtleGreen: '#32CD32',
  turtleShell: '#8FBC8F',

  // UI
  white: '#FFFFFF',
  black: '#000000',
  gold: '#FFD700',

  // Arcoíris
  rainbow: ['#FF0000', '#FF7F00', '#FFFF00', '#00FF00', '#0000FF', '#4B0082', '#8F00FF'],
};

// ============================================================
// UTILIDADES DIBUJO
// ============================================================

export function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function drawCloud(ctx, x, y, scale = 1) {
  ctx.fillStyle = COCO_COLORS.white;
  const s = scale;
  // Nube estilo Cocomelon: círculos superpuestos
  const circles = [
    [0, 0, 1.2], [-0.8, 0.2, 0.8], [0.8, 0.2, 0.8],
    [0, -0.5, 0.6], [-0.4, 0.2, 0.7], [0.4, 0.2, 0.7],
  ];
  circles.forEach(([dx, dy, r]) => {
    ctx.beginPath();
    ctx.arc(x + dx * 30 * s, y + dy * 30 * s, r * 30 * s, 0, Math.PI * 2);
    ctx.fill();
  });
}

export function drawFlower(ctx, x, y, color = '#FF69B4', scale = 1) {
  const s = scale;
  // Tallo
  ctx.strokeStyle = '#32CD32';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 40 * s);
  ctx.stroke();

  // Pétalos
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(angle) * 15 * s;
    const py = y - 40 * s + Math.sin(angle) * 15 * s;
    ctx.beginPath();
    ctx.arc(px, py, 12 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  // Centro
  ctx.fillStyle = COCO_COLORS.gold;
  ctx.beginPath();
  ctx.arc(x, y - 40 * s, 8 * s, 0, Math.PI * 2);
  ctx.fill();
}

export function drawTree(ctx, x, y, scale = 1) {
  const s = scale;
  // Tronco
  ctx.fillStyle = '#8B4513';
  ctx.fillRect(x - 15 * s, y - 60 * s, 30 * s, 60 * s);

  // Copa (3 círculos)
  ctx.fillStyle = '#228B22';
  [[0, -80, 1.0], [0, -100, 0.8], [0, -115, 0.6]].forEach(([dx, dy, r]) => {
    ctx.beginPath();
    ctx.arc(x + dx * s, y + dy * s, 30 * r * s, 0, Math.PI * 2);
    ctx.fill();
  });
}

export function drawStar(ctx, x, y, size = 20, color = '#FFD700') {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? size : size * 0.4;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  // Glow
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, size * 2);
  gradient.addColorStop(0, color + '80');
  gradient.addColorStop(1, color + '00');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, size * 2, 0, Math.PI * 2);
  ctx.fill();
}

// ============================================================
// PERSONAJES 2D COCOMELON
// ============================================================

export function drawNico(ctx, props = {}) {
  const {
    x = 0, y = 0,
    scale = 1,
    bounce = 0,
    squash = 1,
    expression = 'happy',
    lookAt = null,
    legPhase = 0,
  } = props;

  const s = scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, squash);

  // Sombra
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath();
  ctx.ellipse(0, 60 * s, 50 * s, 8 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cola
  ctx.fillStyle = COCO_COLORS.nicoOrange;
  ctx.beginPath();
  ctx.ellipse(-30 * s, -10 * s, 25 * s, 40 * s, Math.PI / 6, 0, Math.PI * 2);
  ctx.fill();

  // Cuerpo (cápsula redondeada)
  ctx.fillStyle = COCO_COLORS.nicoOrange;
  drawRoundedRect(ctx, -45 * s, -60 * s, 90 * s, 100 * s, 45 * s);
  ctx.fill();

  // Barriga
  ctx.fillStyle = COCO_COLORS.nicoBelly;
  ctx.beginPath();
  ctx.ellipse(0, -20 * s, 35 * s, 45 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Patas (animadas)
  ctx.fillStyle = COCO_COLORS.nicoOrange;
  const legOffset = Math.sin(legPhase) * 15 * s;
  // Delanteras
  drawRoundedRect(ctx, -30 * s, 30 * s + legOffset, 25 * s, 50 * s, 12 * s);
  ctx.fill();
  drawRoundedRect(ctx, 5 * s, 30 * s - legOffset, 25 * s, 50 * s, 12 * s);
  ctx.fill();
  // Traseras
  drawRoundedRect(ctx, -25 * s, 40 * s - legOffset, 20 * s, 40 * s, 10 * s);
  ctx.fill();
  drawRoundedRect(ctx, 5 * s, 40 * s + legOffset, 20 * s, 40 * s, 10 * s);
  ctx.fill();

  // Cabeza
  ctx.fillStyle = COCO_COLORS.nicoOrange;
  ctx.beginPath();
  ctx.arc(0, -90 * s, 55 * s, 0, Math.PI * 2);
  ctx.fill();

  // Hocico
  ctx.fillStyle = COCO_COLORS.nicoBelly;
  ctx.beginPath();
  ctx.ellipse(0, -80 * s, 30 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Nariz
  ctx.fillStyle = COCO_COLORS.black;
  ctx.beginPath();
  ctx.arc(0, -85 * s, 8 * s, 0, Math.PI * 2);
  ctx.fill();

  // Orejas
  ctx.fillStyle = '#FF4500';
  // Izquierda
  ctx.beginPath();
  ctx.moveTo(-40 * s, -130 * s);
  ctx.lineTo(-60 * s, -160 * s);
  ctx.lineTo(-20 * s, -140 * s);
  ctx.closePath();
  ctx.fill();
  // Derecha
  ctx.beginPath();
  ctx.moveTo(40 * s, -130 * s);
  ctx.lineTo(60 * s, -160 * s);
  ctx.lineTo(20 * s, -140 * s);
  ctx.closePath();
  ctx.fill();

  // OJOS EXPRESIVOS
  const eyeY = -100 * s;
  const eyeSpacing = 25 * s;
  const eyeSize = 18 * s;
  const pupilSize = 10 * s;

  // Blanco de ojos
  ctx.fillStyle = COCO_COLORS.white;
  [-eyeSpacing, eyeSpacing].forEach(ex => {
    ctx.beginPath();
    ctx.ellipse(ex, eyeY, eyeSize, eyeSize * 1.3, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Pupilas (siguen lookAt o expresión)
  let pupilOffsetX = 0, pupilOffsetY = 0;
  if (lookAt) {
    pupilOffsetX = (lookAt.x - x) * 0.05;
    pupilOffsetY = (lookAt.y - y) * 0.05;
  } else if (expression === 'sad') {
    pupilOffsetY = 3 * s;
  } else if (expression === 'excited') {
    pupilOffsetY = -2 * s;
  }

  ctx.fillStyle = COCO_COLORS.black;
  [-eyeSpacing, eyeSpacing].forEach(ex => {
    ctx.beginPath();
    ctx.arc(ex + pupilOffsetX, eyeY + pupilOffsetY, pupilSize, 0, Math.PI * 2);
    ctx.fill();
  });

  // Highlights
  ctx.fillStyle = COCO_COLORS.white;
  [-eyeSpacing, eyeSpacing].forEach(ex => {
    ctx.beginPath();
    ctx.arc(ex + pupilOffsetX - 3 * s, eyeY + pupilOffsetY - 3 * s, 4 * s, 0, Math.PI * 2);
    ctx.fill();
  });

  // Expresiones extra
  if (expression === 'happy') {
    // Sonrisa
    ctx.strokeStyle = COCO_COLORS.black;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.arc(0, -75 * s, 20 * s, 0.1, Math.PI - 0.1);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawBird(ctx, props = {}) {
  const { x = 0, y = 0, scale = 1, wingPhase = 0, glow = 1 } = props;
  const s = scale;

  ctx.save();
  ctx.translate(x, y);

  // Partículas mágicas
  if (glow > 0) {
    for (let i = 0; i < 12; i++) {
      const angle = (Date.now() * 0.001 + i) * 0.5;
      const r = 40 * s + Math.sin(angle * 2) * 10 * s;
      const px = Math.cos(angle) * r;
      const py = Math.sin(angle) * r - 20 * s;
      ctx.fillStyle = COCO_COLORS.gold + Math.floor(glow * 200).toString(16).padStart(2, '0');
      ctx.beginPath();
      ctx.arc(px, py, 3 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Cuerpo
  ctx.fillStyle = COCO_COLORS.birdBlue;
  ctx.beginPath();
  ctx.ellipse(0, 0, 30 * s, 25 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cabeza
  ctx.beginPath();
  ctx.arc(35 * s, -10 * s, 20 * s, 0, Math.PI * 2);
  ctx.fill();

  // Alas (animadas)
  ctx.fillStyle = '#87CEEB';
  const wingAngle = Math.sin(wingPhase) * 0.8;
  // Izquierda
  ctx.save();
  ctx.translate(-10 * s, -5 * s);
  ctx.rotate(-0.3 + wingAngle);
  ctx.beginPath();
  ctx.ellipse(0, 0, 25 * s, 10 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Derecha
  ctx.save();
  ctx.translate(-10 * s, -5 * s);
  ctx.rotate(0.3 - wingAngle);
  ctx.scale(-1, 1);
  ctx.beginPath();
  ctx.ellipse(0, 0, 25 * s, 10 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Ojos
  ctx.fillStyle = COCO_COLORS.white;
  ctx.beginPath();
  ctx.arc(45 * s, -15 * s, 8 * s, 0, Math.PI * 2);
  ctx.arc(55 * s, -15 * s, 8 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COCO_COLORS.black;
  ctx.beginPath();
  ctx.arc(47 * s, -14 * s, 4 * s, 0, Math.PI * 2);
  ctx.arc(57 * s, -14 * s, 4 * s, 0, Math.PI * 2);
  ctx.fill();

  // Pico
  ctx.fillStyle = '#FF8C00';
  ctx.beginPath();
  ctx.moveTo(65 * s, -8 * s);
  ctx.lineTo(75 * s, -8 * s);
  ctx.lineTo(65 * s, 2 * s);
  ctx.closePath();
  ctx.fill();

  // Glow corporal
  if (glow > 1) {
    ctx.shadowColor = COCO_COLORS.gold;
    ctx.shadowBlur = 20 * s * glow;
  }

  ctx.restore();
}

export function drawBunny(ctx, props = {}) {
  const { x = 0, y = 0, scale = 1, hop = 0, earPhase = 0 } = props;
  const s = scale;

  ctx.save();
  ctx.translate(x, y - hop);

  // Sombra
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath();
  ctx.ellipse(0, 40 * s, 35 * s, 6 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cuerpo
  ctx.fillStyle = COCO_COLORS.bunnyWhite;
  drawRoundedRect(ctx, -30 * s, -20 * s, 60 * s, 50 * s, 30 * s);
  ctx.fill();

  // Cabeza
  ctx.beginPath();
  ctx.arc(0, -40 * s, 30 * s, 0, Math.PI * 2);
  ctx.fill();

  // Orejas (animadas)
  ctx.fillStyle = COCO_COLORS.bunnyWhite;
  const earBend = Math.sin(earPhase) * 0.3;
  // Izquierda
  ctx.save();
  ctx.translate(-12 * s, -60 * s);
  ctx.rotate(-0.2 + earBend);
  drawRoundedRect(ctx, -8 * s, -40 * s, 16 * s, 50 * s, 8 * s);
  ctx.fill();
  // Interior rosa
  ctx.fillStyle = COCO_COLORS.bunnyPink;
  drawRoundedRect(ctx, -4 * s, -35 * s, 8 * s, 30 * s, 4 * s);
  ctx.fill();
  ctx.restore();
  // Derecha
  ctx.save();
  ctx.translate(12 * s, -60 * s);
  ctx.rotate(0.2 - earBend);
  drawRoundedRect(ctx, -8 * s, -40 * s, 16 * s, 50 * s, 8 * s);
  ctx.fill();
  ctx.fillStyle = COCO_COLORS.bunnyPink;
  drawRoundedRect(ctx, -4 * s, -35 * s, 8 * s, 30 * s, 4 * s);
  ctx.fill();
  ctx.restore();

  // Ojos
  ctx.fillStyle = COCO_COLORS.white;
  ctx.beginPath();
  ctx.ellipse(-10 * s, -40 * s, 10 * s, 12 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(10 * s, -40 * s, 10 * s, 12 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COCO_COLORS.black;
  ctx.beginPath();
  ctx.arc(-8 * s, -38 * s, 5 * s, 0, Math.PI * 2);
  ctx.arc(12 * s, -38 * s, 5 * s, 0, Math.PI * 2);
  ctx.fill();

  // Nariz
  ctx.fillStyle = '#FF1493';
  ctx.beginPath();
  ctx.arc(0, -30 * s, 4 * s, 0, Math.PI * 2);
  ctx.fill();

  // Colita
  ctx.fillStyle = COCO_COLORS.bunnyWhite;
  ctx.beginPath();
  ctx.arc(0, 15 * s, 10 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawTurtle(ctx, props = {}) {
  const { x = 0, y = 0, scale = 1, headExtend = 0 } = props;
  const s = scale;

  ctx.save();
  ctx.translate(x, y);

  // Sombra
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath();
  ctx.ellipse(0, 25 * s, 40 * s, 5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Caparazón
  ctx.fillStyle = COCO_COLORS.turtleShell;
  ctx.beginPath();
  ctx.ellipse(0, 0, 45 * s, 25 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Patrón caparazón (hexágonos)
  ctx.strokeStyle = COCO_COLORS.turtleGreen;
  ctx.lineWidth = 2 * s;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(0, 0, 15 * s + i * 6 * s, 8 * s + i * 3 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Cuerpo
  ctx.fillStyle = COCO_COLORS.turtleGreen;
  drawRoundedRect(ctx, -30 * s, 15 * s, 60 * s, 25 * s, 15 * s);
  ctx.fill();

  // Cabeza
  ctx.save();
  ctx.translate(0, 15 * s + headExtend * 30 * s);
  ctx.fillStyle = COCO_COLORS.turtleGreen;
  ctx.beginPath();
  ctx.arc(0, 0, 20 * s, 0, Math.PI * 2);
  ctx.fill();

  // Ojos
  ctx.fillStyle = COCO_COLORS.white;
  ctx.beginPath();
  ctx.arc(-8 * s, -5 * s, 7 * s, 0, Math.PI * 2);
  ctx.arc(8 * s, -5 * s, 7 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COCO_COLORS.black;
  ctx.beginPath();
  ctx.arc(-7 * s, -5 * s, 3.5 * s, 0, Math.PI * 2);
  ctx.arc(9 * s, -5 * s, 3.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Patas
  ctx.fillStyle = COCO_COLORS.turtleGreen;
  [-25, 25].forEach(ex => {
    [-15, 15].forEach(ey => {
      drawRoundedRect(ctx, ex * s, ey * s + 20 * s, 15 * s, 25 * s, 7 * s);
      ctx.fill();
    });
  });

  // Colita
  ctx.beginPath();
  ctx.arc(0, 30 * s, 6 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawMagicStar(ctx, props = {}) {
  const { x = 0, y = 0, scale = 1, rotation = 0, pulse = 1 } = props;
  const s = scale * pulse;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);

  // Glow
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 50 * s);
  gradient.addColorStop(0, COCO_COLORS.gold + '60');
  gradient.addColorStop(1, COCO_COLORS.gold + '00');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, 0, 50 * s, 0, Math.PI * 2);
  ctx.fill();

  // Estrella
  ctx.fillStyle = COCO_COLORS.gold;
  ctx.shadowColor = COCO_COLORS.gold;
  ctx.shadowBlur = 10 * s;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? 25 * s : 10 * s;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

// ============================================================
// FONDO COCOMELON
// ============================================================

export function drawBackground(ctx, width, height, time, section) {
  const isNight = time > 132 && time < 180; // Noche en montaña

  // Cielo gradiente
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  if (isNight) {
    gradient.addColorStop(0, '#1A1A2E');
    gradient.addColorStop(0.5, '#2D3A4A');
    gradient.addColorStop(1, '#6B8E5A');
  } else {
    gradient.addColorStop(0, COCO_COLORS.skyBlue);
    gradient.addColorStop(0.7, COCO_COLORS.skyLight);
    gradient.addColorStop(1, COCO_COLORS.grassGreen);
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Suelo
  const groundY = height * 0.75;
  const groundGradient = ctx.createLinearGradient(0, groundY, 0, height);
  groundGradient.addColorStop(0, COCO_COLORS.grassGreen);
  groundGradient.addColorStop(1, COCO_COLORS.grassDark);
  ctx.fillStyle = groundGradient;
  ctx.fillRect(0, groundY, width, height - groundY);

  // Nubes (animadas)
  const cloudOffset = (time * 5) % (width + 200);
  for (let i = 0; i < 5; i++) {
    const cx = (i * 400 + cloudOffset) % (width + 200) - 100;
    const cy = 100 + i * 80;
    drawCloud(ctx, cx, cy, 1 + i * 0.2);
  }

  // Flores en el suelo
  for (let i = 0; i < 8; i++) {
    const fx = (i * 240 + time * 2) % width;
    const fy = groundY + 20 + (i % 3) * 15;
    const colors = [COCO_COLORS.pink, COCO_COLORS.yellow, COCO_COLORS.orange, COCO_COLORS.white, COCO_COLORS.blue];
    drawFlower(ctx, fx, fy, colors[i % colors.length], 0.8);
  }

  // Árboles lejanos
  for (let i = 0; i < 4; i++) {
    const tx = (i * 500 + 100) % width;
    const ty = groundY;
    drawTree(ctx, tx, ty, 0.8 + i * 0.2);
  }

  // Estrellas (si es noche)
  if (isNight) {
    for (let i = 0; i < 50; i++) {
      const sx = (i * 37 + time * 2) % width;
      const sy = 50 + (i * 13) % (groundY - 100);
      const twinkle = 0.5 + 0.5 * Math.sin(time * 3 + i);
      ctx.fillStyle = COCO_COLORS.gold + Math.floor(twinkle * 200).toString(16).padStart(2, '0');
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ============================================================
// TEXTO KINETIC (estilo Cocomelon)
// ============================================================

export function drawKineticText(ctx, text, x, y, options = {}) {
  const {
    fontSize = 72,
    color = COCO_COLORS.white,
    strokeColor = COCO_COLORS.black,
    strokeWidth = 4,
    fontFamily = 'bold "Quicksand", "Nunito Sans", sans-serif',
    wordIndex = 0,
    wordCount = 1,
    appearProgress = 1,
    bounceProgress = 0,
    isKeyword = false,
  } = options;

  ctx.save();
  ctx.font = `${fontSize}px ${fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Efecto bounce
  const bounceY = Math.sin(bounceProgress * Math.PI * 4) * 10 * (1 - appearProgress);

  // Palabra por palabra
  const words = text.split(' ');
  const totalWidth = words.reduce((sum, w) => sum + ctx.measureText(w + ' ').width, 0);
  let currentX = x - totalWidth / 2;

  words.forEach((word, i) => {
    const wWidth = ctx.measureText(word + ' ').width;
    const wordAppear = Math.min(Math.max(appearProgress * wordCount - i, 0), 1);
    const wordBounce = Math.sin((bounceProgress + i * 0.1) * Math.PI * 4) * 8 * (1 - wordAppear);

    if (wordAppear > 0) {
      ctx.globalAlpha = wordAppear;
      ctx.translate(currentX + wWidth / 2, y + bounceY + wordBounce);
      ctx.scale(wordAppear, wordAppear);

      // Keyword highlight
      const kColor = isKeyword && i === Math.floor(words.length / 2) ? COCO_COLORS.gold : color;
      const kStroke = isKeyword && i === Math.floor(words.length / 2) ? COCO_COLORS.orange : strokeColor;

      ctx.strokeStyle = kStroke;
      ctx.lineWidth = strokeWidth;
      ctx.fillStyle = kColor;
      ctx.strokeText(word, 0, 0);
      ctx.fillText(word, 0, 0);

      ctx.scale(1 / wordAppear, 1 / wordAppear);
      ctx.translate(-currentX - wWidth / 2, -y - bounceY - wordBounce);
    }
    currentX += wWidth;
  });

  ctx.restore();
}

export function drawLyrics(ctx, lyrics, width, height, time, section) {
  if (!lyrics) return;

  const sectionTime = time - section.start;
  const activeLines = lyrics.filter(l => sectionTime >= l.s - section.start && sectionTime <= l.e - section.start);

  activeLines.forEach((line, i) => {
    const lineProgress = Math.min(Math.max((sectionTime - (l.s - section.start)) / 0.5, 0), 1);
    const y = height * 0.15 + i * 100;
    drawKineticText(ctx, line.text, width / 2, y, {
      appearProgress: lineProgress,
      bounceProgress: sectionTime,
      wordCount: activeLines.length,
      wordIndex: i,
    });
  });
}

// ============================================================
// OUTRO TEXT
// ============================================================

export function drawOutroText(ctx, width, height, sectionTime) {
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
      const y = height * 0.3 + i * 90;
      const isKeyword = ['soñar', 'grandes', 'ilusión', 'corazón', 'rinde'].some(k => text.includes(k));
      drawKineticText(ctx, text, width / 2, y, {
        fontSize: 64,
        appearProgress: progress,
        bounceProgress: sectionTime,
        isKeyword,
        color: isKeyword ? COCO_COLORS.gold : COCO_COLORS.white,
        strokeColor: isKeyword ? COCO_COLORS.orange : COCO_COLORS.black,
      });
    }
  });
}

export function drawEndCard(ctx, width, height) {
  // Botón SUSCRÍBETE
  const btnW = 400, btnH = 100;
  const btnX = width / 2 - btnW / 2;
  const btnY = height * 0.7;
  const pulse = 1 + 0.1 * Math.sin(Date.now() * 0.005);

  ctx.save();
  ctx.translate(width / 2, btnY + btnH / 2);
  ctx.scale(pulse, pulse);
  ctx.translate(-width / 2, -btnY - btnH / 2);

  // Fondo botón
  const gradient = ctx.createLinearGradient(btnX, btnY, btnX + btnW, btnY + btnH);
  gradient.addColorStop(0, '#FF0000');
  gradient.addColorStop(1, '#CC0000');
  ctx.fillStyle = gradient;
  drawRoundedRect(ctx, btnX, btnY, btnW, btnH, 30);
  ctx.fill();

  // Texto
  ctx.fillStyle = COCO_COLORS.white;
  ctx.font = 'bold 56px "Quicksand", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SUSCRÍBETE', width / 2, btnY + btnH / 2);

  // Flecha
  ctx.fillStyle = COCO_COLORS.yellow;
  ctx.beginPath();
  ctx.moveTo(width / 2 + 150, btnY + btnH / 2);
  ctx.lineTo(width / 2 + 200, btnY + btnH / 2 - 15);
  ctx.lineTo(width / 2 + 200, btnY + btnH / 2 + 15);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

// ============================================================
// EXPORT
// ============================================================

export default {
  COCO_COLORS,
  drawRoundedRect,
  drawCloud,
  drawFlower,
  drawTree,
  drawStar,
  drawNico,
  drawBird,
  drawBunny,
  drawTurtle,
  drawMagicStar,
  drawBackground,
  drawKineticText,
  drawLyrics,
  drawOutroText,
  drawEndCard,
};