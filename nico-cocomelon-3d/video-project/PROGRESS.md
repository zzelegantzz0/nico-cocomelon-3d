# PROGRESS – nico-cocomelon-3d  (updated 2026-12-07 18:30)

Phase: building_scenes
Current version: v1 (WIP)
Done:
- ✅ Preflight completo: Node, npm, Python, ffmpeg, Playwright, three, gsap, canvas, faster-whisper, rembg
- ✅ Keys cargadas: ELEVENLABS_API_KEY, PIXABAY_API_KEY
- ✅ VO generado via ElevenLabs (Bella, 4.5 min, 271s)
- ✅ Transcripción faster-whisper + beats.json (372 palabras limpias)
- ✅ Pipeline 2D original creado (backup en plan/)
- ✅ **NUEVO: Pipeline Cocomelon 3D puro**
  - three-core.js: escena, cámara, luces, suelo, cielo, nubes, flores, árboles, partículas, arcoíris
  - characters.js: Nico, Pajarito, Conejo, Tortuga, Estrella mágica - todos geométricos 3D
  - song-data.js: Estructura completa 16 secciones (6 estribillos, 7 versos, puente, intro, outro, endcard)
  - render.js: Pipeline principal CLI --from --to --fps --scale --out --jpg --mp4
  - preview.mjs: Contact sheets fast preview
- ✅ package.json actualizado con dependencias 3D

In progress:
- 🔄 Test render preview (0-10s) para verificar pipeline
- 🔄 Luego render completo por secciones

Next step: Render preview 0-10s → revisar contact sheet → ajustar → render completo

Open issues / user feedback not yet fixed:
- Preview no probado aún
- Posibles ajustes de timing/coreografía tras ver preview
- Música de fondo no integrada aún (opcional)
- Versión Shorts 9:16 pendiente (re-layout nativo)

Key decisions & preferences:
- Cocomelon 3D puro: Three.js + geometrías simples + colores primarios saturados
- Estructura canción: 6 estribillos + 7 versos + puente + intro/outro = 4.5 min
- Personajes: Nico (zorro), Pajarito (guía), Conejo, Tortuga, Estrella mágica
- Animaciones: bounce, squash&stretch, pop-in, loops estilo Cocomelon

Key files: src/three-core.js, src/characters.js, src/song-data.js, src/render.js, scripts/preview.mjs, assets/vo/nico_v1.mp3, assets/vo/beats.json