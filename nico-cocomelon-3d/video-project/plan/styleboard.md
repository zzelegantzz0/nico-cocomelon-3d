# Styleboard – "El Pequeño Zorro Nico"

**Mood:** Cuento infantil ilustrado, acuarela suave, mágico pero grounded  
**Referencias:** Libros de Oliver Jeffers, Rebecca Sugar (Steven Universe backgrounds), Studio Ghibli (momentos tiernos)  
**Intensidad:** 2-3 (claridad emocional, motion supports message)

---

## 🎨 Paleta de Colores (60-30-10)

| Rol | Hex | Uso | Variable CSS |
|-----|-----|-----|--------------|
| **Fondo principal** | `#F5F0E8` | Papel/textura base, 60% | `--bg-paper` |
| **Bosque/Naturaleza** | `#6B8E5A` | Árboles, hierba, 30% | `--forest-green` |
| **Cielo/Noche** | `#2D3A4A` | Cielo nocturno, 10% | `--night-sky` |
| **Acento Mágico** | `#FFD23F` | Estrellas, pajarito, magia, highlights | `--gold-star` |
| **Acento Cálido** | `#E8A87C` | Nico (zorro), tonos piel, calidez | `--fox-orange` |
| **Acento Suave** | `#A8D0E6` | Río, mariposas, luz diurna | `--sky-blue` |
| **Texto Principal** | `#2C2C2C` | Casi negro, legible | `--text-dark` |
| **Texto Claro** | `#FFFFFF` | Sobre fondos oscuros | `--text-light` |
| **Rosa Dulce** | `#F4B8C4` | Conejo, flores, ternura | `--blush-pink` |
| **Verde Menta** | `#B8E0C8` | Tortuga, brotes, vida | `--mint-green` |

**Gradientes clave:**
- Cielo atardecer: `linear-gradient(180deg, #FFD23F 0%, #E8A87C 50%, #6B8E5A 100%)`
- Noche mágica: `linear-gradient(180deg, #2D3A4A 0%, #1A1A2E 100%)`
- Estrella glow: `radial-gradient(circle, #FFD23F 0%, transparent 70%)`

---

## 🔤 Tipografía

| Uso | Fuente | Fallback | Peso | Tamaño ref (1080p) |
|-----|--------|----------|------|-------------------|
| **Títulos / Keywords** | **Caveat Brush** (Google Fonts, OFL) | Permanent Marker | 400 | 96-144px |
| **Display / Mágico** | **Allura** (Google Fonts, OFL) | Great Vibes | 400 | 72-108px |
| **Body / Narrador** | **Nunito Sans** (Google Fonts, OFL) | Inter, system-ui | 400/600 | 32-42px |
| **UI / Botones** | **Quicksand** (Google Fonts, OFL) | Nunito Sans | 500/700 | 28-36px |

**Jerarquía visual:**
- Palabra clave (keyword) = 2-3× tamaño filler + color acento + gradiente
- Filler = ultra-thin/light, gris 60%, tamaño base
- Mágico (Allura) = solo para "sueños", "estrellas", "magia", "corazón"

---

## 🖼️ Keyframes de Referencia (4 frames para aprobar)

### KF1 – Portada / Inicio (0:00)
```
Título: "EL PEQUEÑO ZORRO QUE QUERÍA TOCAR LAS ESTRELLAS"
Subtítulo: "Un cuento sobre soñar sin límites"
Visual: Nico sentado en colina suave, silueta contra cielo atardecer
Estilo: Acuarela bordes suaves, textura papel visible
Colores: #FFD23F (título), #F5F0E8 (fondo), #6B8E5A (colina)
Tipografía: Caveat Brush (título) + Allura ("estrellas")
```

### KF2 – Encuentro Mágico (0:44)
```
Visual: Pajarito azul luminoso flotando frente a Nico en la noche
Pajarito: Glow #FFD23F, partículas doradas, alas semitransparentes
Nico: Expresión asombro, ojos reflejan luz, pelaje #E8A87C suave
Fondo: Bosque nocturno #2D3A4A, luciérnagas #FFD23F
Texto en pantalla: "¿Por qué estás triste, pequeño zorro?" (Allura, #FFD23F)
```

### KF3 – Cima de la Montaña (2:02)
```
Visual: Gran revelación - cielo explotando en estrellas
Cámara: Wide, Nico y pajarito pequeños en primer plano (silketa)
Cielo: Miles de partículas #FFD23F, constelaciones sutiles, Vía Láctea
Estrella fugaz: Streak arcoíris cruzando diagonal
Texto: "Los sueños... la bondad... la imaginación" (kinetic, appear word-by-word)
```

### KF4 – Mensaje Final (3:50)
```
Visual: Nico mirando a cámara, fondo suave desenfocado
Texto kinetic (centrado, safe zone):
"Nunca dejes de soñar"
"porque los sueños más grandes"
"comienzan con una pequeña ilusión"
"y un corazón que nunca se rinde"
Animación: Palabra por palabra, blur-in 200ms, stagger 80ms
Keyword "soñar" = Caveat Brush + gradiente #FFD23F→#E8A87C
Keyword "grandes" = scale 1.5x + glow
Keyword "corazón" = Allura + rosa #F4B8C4 + latido sutil
Botón CTA: "SUSCRÍBETE" (Quicksand 700, #2D3A4A bg, #FFD23F texto, pulse)
```

---

## 🎭 Character Design – Nico (Zorro)

**Silhoueta:** Redondeada, amable, no angular
**Colores:** Base `#E8A87C`, vientre `#F5F0E8`, punta cola `#F5F0E8`, orejas `#D4956A`
**Ojos:** Grandes, expresivos, negros con highlight blanco
**Expresiones clave:** Asombro, tristeza, determinación, alegría, sabiduría, ternura
**Poses necesarias:** Sentado colina, caminando, mano extendida, abrazando, mirando cámara, gesto "creer en ti"

---

## 🐦 Character Design – Pajarito Azul (Guía Mágico)

**Forma:** Redondeado, pequeño (1/3 tamaño Nico)
**Color:** Azul luminoso `#7EC8E3` → glow `#FFD23F`
**Efecto:** Emisor de luz, partículas sutiles constantes
**Alas:** Semitransparentes, dejan estela al moverse
**Personalidad:** Sabio, gentil, paciente, mágico

---

## 🎬 Motion Language

| Principio | Aplicación |
|-----------|------------|
| **Easing** | easeOutCubic entradas (300-500ms), easeInCubic salidas (200ms) |
| **Stagger** | Elementos relacionados 60-80ms |
| **Overshoot** | 5-8% solo en momentos mágicos (estrella aparece, pajarito) |
| **Parallax** | 3-4 capas: fondo lejano (0.2x), medio (0.5x), cerca (1x), UI (fixed) |
| **Transiciones** | Cross-dissolve (suave), iris/wipe (mágico), match cut (emocional) |
| **Kinetic Type** | Blur-in (12→0px, y+20→0, 180ms), letter stagger 30ms, keyword glow |

---

## 🔊 Sound Design

| Momento | SFX | Música |
|---------|-----|--------|
| Intro | Page turn suave | Piano suave + strings (loop 30s) |
| Bosque | Pájaros, viento hojas | + Flauta dulce |
| Noche | Grillos, brillo estrellas | Piano solo, reverberante |
| Pajarito aparece | Campanilla + whoosh mágico | Arpa / celesta |
| Viaje | Pasos suaves, agua, flutter | Cello cálido entra |
| Estrella fugaz | Whoosh ascendente + chime | Crescendo strings |
| Sabiduría | Silence + piano note | Piano emotivo, lento |
| Regalo estrella | Cristalina, sustain | Campana + pad cálido |
| Mensaje final | Heartbeat sutil bajo piano | Piano solo, ritardando |
| CTA | Pop suave botón | Fade out 3s |

**Loudness:** -14 LUFS integrated, True Peak -1.5 dBTP (ffmpeg loudnorm two-pass)

---

## 📐 Safe Zones (16:9 YouTube)

- **Top:** 120px (evitar texto/UI)
- **Bottom:** 180px (descripción, comentarios)
- **Left/Right:** 80px cada lado
- **Captions zone:** 65-75% altura (centro vertical)
- **Title safe:** 90% centro

---

## ✅ Próximos Pasos (requiere aprobación)

1. **Aprobar styleboard** (paleta, fuentes, 4 keyframes) → Yo renderizo style frames
2. **Aprobar storyboard** (timing, escenas) → Yo construyo data.js/beats.json final
3. **Construir escenas** en src/scenes/ (una por una, preview loop)
4. **Render final** → QA → Entrega MP4 + versión Shorts (re-layout 9:16)