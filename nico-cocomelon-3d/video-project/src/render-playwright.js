#!/usr/bin/env node
/**
 * Render usando Playwright + Headless Chrome
 * Usage: node src/render-playwright.js --from  --to  --fps <n> --scale <0-1> --out <dir> [--jpg]
 */

import { parseArgs } from 'node:util';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { chromium } from 'playwright';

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
  console.error('Usage: node src/render-playwright.js --from  --to  --fps <n> --scale <0-1> --out <dir> [--jpg] [--mp4]');
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });

const duration = to - from;
const frameCount = Math.ceil(duration * fps);
const width = Math.round(1920 * scale);
const height = Math.round(1080 * scale);

console.log(`🎬 Renderizando ${frameCount} frames (${from}s → ${to}s) @ ${fps}fps, ${width}x${height}`);
console.log(`📁 Output: ${outDir}`);

const htmlPath = resolve('src/render.html');
const fileUrl = `file://${htmlPath}`;

async function render() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width, height } });

  console.log('🌐 Cargando escena Three.js...');
  await page.goto(fileUrl, { waitUntil: 'networkidle', timeout: 60000 });

  // Esperar a que Three.js esté listo
  await page.waitForFunction(() => window.renderFrameSync !== undefined, { timeout: 30000 });
  console.log('✅ Escena lista, iniciando render...');

  const t0 = Date.now();

  for (let i = 0; i < frameCount; i++) {
    const t = from + i / fps;

    // Renderizar frame
    await page.evaluate((time) => {
      window.renderFrameSync(time);
    }, t);

    // Capturar screenshot
    const buffer = await page.screenshot({ type: useJpg ? 'jpeg' : 'png', quality: useJpg ? 92 : undefined });

    const frameName = String(i).padStart(5, '0') + (useJpg ? '.jpg' : '.png');
    writeFileSync(join(outDir, frameName), buffer);

    // Progress
    if (i % Math.max(1, Math.floor(frameCount / 20)) === 0) {
      const pct = ((i + 1) / frameCount * 100).toFixed(1);
      const elapsed = (Date.now() - t0) / 1000;
      const eta = elapsed / (i + 1) * (frameCount - i - 1);
      console.log(`  ${pct}% | frame ${i+1}/${frameCount} | ${elapsed.toFixed(1)}s elapsed | ETA: ${eta.toFixed(1)}s`);
    }
  }

  await browser.close();

  const totalTime = (Date.now() - t0) / 1000;
  console.log(`✅ Render completo: ${frameCount} frames en ${totalTime.toFixed(1)}s`);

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
}

render().catch(err => {
  console.error('❌ Error:', err);
  process.exit(1);
});