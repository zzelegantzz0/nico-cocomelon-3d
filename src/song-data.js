/**
 * Estructura de la Canción "Nico el Zorrito" - Estilo Cocomelon
 * Basada en beats del VO (271s = 4.5 min)
 * Formato: Verso - Estribillo - Verso - Estribillo...
 */

export const SONG_STRUCTURE = {
  // Config global
  totalDuration: 271, // segundos
  fps: 30,
  width: 1920,
  height: 1080,

  // Secciones de la canción
  sections: [
    // INTRO (0-8s) - Instrumental + título
    {
      id: 'intro',
      type: 'intro',
      start: 0,
      end: 8,
      duration: 8,
      camera: { position: [0, 3, 12], target: [0, 1, 0] },
      action: 'title_reveal',
    },

    // ESTRIBILLO 1 (8-22s) - "Nico, Nico, pequeño zorro..."
    {
      id: 'chorus1',
      type: 'chorus',
      start: 8,
      end: 22,
      duration: 14,
      lyrics: [
        { text: 'Nico, Nico, pequeño zorro', start: 8, end: 11 },
        { text: 'Mira las estrellas, brilla el cielo', start: 11, end: 15 },
        { text: 'Sueña grande, no te rindas', start: 15, end: 18 },
        { text: 'Los sueños vuelan, no tienen límites', start: 18, end: 22 },
      ],
      camera: { position: [0, 2, 10], target: [0, 1, 0] },
      characters: ['nico'],
      choreography: 'nico_bounce_dance',
    },

    // VERSO 1 (22-38s) - Nico en colina cuenta estrellas
    {
      id: 'verse1',
      type: 'verse',
      start: 22,
      end: 38,
      duration: 16,
      lyrics: [
        { text: 'En su colina Nico se sienta', start: 22, end: 25 },
        { text: 'Cuenta estrellas una a una', start: 25, end: 28 },
        { text: 'Una, dos, tres, cuatro, cinco', start: 28, end: 32 },
        { text: '¡Mira qué bonitas son!', start: 32, end: 35 },
        { text: 'Quiere tocar una, sí quiere volar', start: 35, end: 38 },
      ],
      camera: { position: [3, 2, 8], target: [0, 1.5, 0] },
      characters: ['nico'],
      choreography: 'nico_count_stars',
    },

    // ESTRIBILLO 2 (38-52s)
    {
      id: 'chorus2',
      type: 'chorus',
      start: 38,
      end: 52,
      duration: 14,
      lyrics: [
        { text: 'Nico, Nico, pequeño zorro', start: 38, end: 41 },
        { text: 'Mira las estrellas, brilla el cielo', start: 41, end: 45 },
        { text: 'Sueña grande, no te rindas', start: 45, end: 48 },
        { text: 'Los sueños vuelan, no tienen límites', start: 48, end: 52 },
      ],
      camera: { position: [0, 2, 10], target: [0, 1, 0] },
      characters: ['nico'],
      choreography: 'nico_bounce_dance',
    },

    // VERSO 2 (52-68s) - Conejito aparece, dice "muy lejos"
    {
      id: 'verse2',
      type: 'verse',
      start: 52,
      end: 68,
      duration: 16,
      lyrics: [
        { text: 'Llega el conejito saltando', start: 52, end: 55 },
        { text: 'Nico, Nico, están muy lejos', start: 55, end: 58 },
        { text: 'Las estrellas no se pueden tocar', start: 58, end: 62 },
        { text: 'Pero Nico sonríe y sigue soñando', start: 62, end: 66 },
        { text: '¡Yo no me rindo, yo sé volar!', start: 66, end: 68 },
      ],
      camera: { position: [2, 2, 7], target: [0, 1, 0] },
      characters: ['nico', 'bunny'],
      choreography: 'bunny_hop_nico_smile',
    },

    // ESTRIBILLO 3 (68-82s)
    {
      id: 'chorus3',
      type: 'chorus',
      start: 68,
      end: 82,
      duration: 14,
      lyrics: [
        { text: 'Nico, Nico, pequeño zorro', start: 68, end: 71 },
        { text: 'Mira las estrellas, brilla el cielo', start: 71, end: 75 },
        { text: 'Sueña grande, no te rindas', start: 75, end: 78 },
        { text: 'Los sueños vuelan, no tienen límites', start: 78, end: 82 },
      ],
      camera: { position: [0, 2, 10], target: [0, 1, 0] },
      characters: ['nico', 'bunny'],
      choreography: 'both_dance',
    },

    // VERSO 3 (82-100s) - Pajarito azul mágico aparece
    {
      id: 'verse3',
      type: 'verse',
      start: 82,
      end: 100,
      duration: 18,
      lyrics: [
        { text: 'De repente brilla una lucecita', start: 82, end: 85 },
        { text: 'Un pajarito azul bajaba volando', start: 85, end: 88 },
        { text: 'Brilla como estrella, brilla como sol', start: 88, end: 92 },
        { text: 'Nico, ven conmigo, te voy a enseñar', start: 92, end: 96 },
        { text: 'Cómo tocar las estrellas sin volar', start: 96, end: 100 },
      ],
      camera: { position: [0, 3, 10], target: [0, 2, 0] },
      characters: ['nico', 'bird'],
      choreography: 'bird_appears_nico_follows',
    },

    // PUENTE (100-118s) - Viaje: río, mariposas, tortuga
    {
      id: 'bridge',
      type: 'bridge',
      start: 100,
      end: 118,
      duration: 18,
      lyrics: [
        { text: 'Cruzan el río que brilla cristal', start: 100, end: 104 },
        { text: 'Mariposas brillan, danzan en el aire', start: 104, end: 108 },
        { text: 'Una tortuguita necesitan ayudar', start: 108, end: 112 },
        { text: 'Nico la libera, todos felices son', start: 112, end: 116 },
        { text: '¡No hay que dejar a nadie atrás!', start: 116, end: 118 },
      ],
      camera: { position: [4, 3, 8], target: [0, 1, 0] },
      characters: ['nico', 'bird', 'turtle'],
      choreography: 'journey_sequence',
    },

    // ESTRIBILLO 4 (118-132s) - Versión extendida con armonías
    {
      id: 'chorus4',
      type: 'chorus',
      start: 118,
      end: 132,
      duration: 14,
      lyrics: [
        { text: 'Nico, Nico, pequeño zorro', start: 118, end: 121 },
        { text: 'Mira las estrellas, brilla el cielo', start: 121, end: 125 },
        { text: 'Sueña grande, no te rindas', start: 125, end: 128 },
        { text: 'Los sueños vuelan, no tienen límites', start: 128, end: 132 },
      ],
      camera: { position: [0, 2, 12], target: [0, 1, 0] },
      characters: ['nico', 'bird', 'turtle', 'bunny'],
      choreography: 'group_dance',
    },

    // VERSO 4 (132-150s) - Cima montaña, estrellas explotan
    {
      id: 'verse4',
      type: 'verse',
      start: 132,
      end: 150,
      duration: 18,
      lyrics: [
        { text: 'Suben la montaña, llegan a la cima', start: 132, end: 136 },
        { text: 'El pajarito señala el cielo infinito', start: 136, end: 140 },
        { text: '¡Mira! Las estrellas bailan para ti', start: 140, end: 144 },
        { text: 'Una estrella fugaz cruza el cielo', start: 144, end: 147 },
        { text: 'Nico extiende la mano y toca la luz', start: 147, end: 150 },
      ],
      camera: { position: [0, 5, 15], target: [0, 3, 0] },
      characters: ['nico', 'bird'],
      choreography: 'mountain_top_stars',
    },

    // VERSO 5 (150-168s) - Sabiduría del pajarito
    {
      id: 'verse5',
      type: 'verse',
      start: 150,
      end: 168,
      duration: 18,
      lyrics: [
        { text: 'Las estrellas están lejos, es verdad', start: 150, end: 154 },
        { text: 'Pero los sueños te llevan más allá', start: 154, end: 158 },
        { text: 'La bondad y la imaginación', start: 158, end: 161 },
        { text: 'Son alas que te hacen volar', start: 161, end: 164 },
        { text: 'Nico lo entiende, su corazón brilla', start: 164, end: 168 },
      ],
      camera: { position: [2, 3, 8], target: [0, 2, 0] },
      characters: ['nico', 'bird'],
      choreography: 'wisdom_moment',
    },

    // ESTRIBILLO 5 (168-182s) - Emocional
    {
      id: 'chorus5',
      type: 'chorus',
      start: 168,
      end: 182,
      duration: 14,
      lyrics: [
        { text: 'Nico, Nico, pequeño zorro', start: 168, end: 171 },
        { text: 'Toca las estrellas con tu corazón', start: 171, end: 175 },
        { text: 'Sueña grande, nunca te rindas', start: 175, end: 178 },
        { text: 'Los sueños vuelan, no tienen límites', start: 178, end: 182 },
      ],
      camera: { position: [0, 2, 10], target: [0, 1.5, 0] },
      characters: ['nico', 'bird'],
      choreography: 'emotional_dance',
    },

    // VERSO 6 (182-198s) - Regalo estrella, vuelta al bosque
    {
      id: 'verse6',
      type: 'verse',
      start: 182,
      end: 198,
      duration: 16,
      lyrics: [
        { text: 'El pajarito regala una estrellita', start: 182, end: 186 },
        { text: 'Para que nunca dejes de soñar', start: 186, end: 190 },
        { text: 'Nico la abraza, feliz vuelve a casa', start: 190, end: 194 },
        { text: 'Mañana cuenta su aventura a todos', start: 194, end: 198 },
      ],
      camera: { position: [3, 2, 8], target: [0, 1, 0] },
      characters: ['nico', 'bird'],
      choreography: 'gift_return_home',
    },

    // VERSO 7 (198-214s) - Conejito pregunta, Nico responde
    {
      id: 'verse7',
      type: 'verse',
      start: 198,
      end: 214,
      duration: 16,
      lyrics: [
        { text: 'Conejito pregunta: ¿Yo también puedo?', start: 198, end: 202 },
        { text: 'Nico dice: ¡Claro que sí, pequeño!', start: 202, end: 206 },
        { text: 'Cree en ti, nunca dejes de intentarlo', start: 206, end: 210 },
        { text: 'Todos los animalitos empiezan a soñar', start: 210, end: 214 },
      ],
      camera: { position: [2, 2, 7], target: [0, 1, 0] },
      characters: ['nico', 'bunny', 'turtle', 'bird'],
      choreography: 'group_empowerment',
    },

    // ESTRIBILLO FINAL 6 (214-228s) - Todos juntos, gran final
    {
      id: 'chorus6',
      type: 'chorus',
      start: 214,
      end: 228,
      duration: 14,
      lyrics: [
        { text: 'Nico, Nico, pequeño zorro', start: 214, end: 217 },
        { text: 'Todos tocamos estrellas hoy', start: 217, end: 221 },
        { text: 'Soñamos grandes, nunca nos rendimos', start: 221, end: 225 },
        { text: 'Los sueños vuelan, no tienen límites', start: 225, end: 228 },
      ],
      camera: { position: [0, 3, 14], target: [0, 1, 0] },
      characters: ['nico', 'bird', 'bunny', 'turtle'],
      choreography: 'grand_finale',
    },

    // OUTRO (228-250s) - Mensaje final kinetic type
    {
      id: 'outro',
      type: 'outro',
      start: 228,
      end: 250,
      duration: 22,
      lyrics: [
        { text: 'Nunca dejes de soñar', start: 228, end: 232 },
        { text: 'Los sueños más grandes', start: 232, end: 235 },
        { text: 'Comienzan con una pequeña ilusión', start: 235, end: 240 },
        { text: 'Y un corazón que nunca se rinde', start: 240, end: 245 },
        { text: 'Suscríbete para más canciones', start: 245, end: 250 },
      ],
      camera: { position: [0, 2, 10], target: [0, 1.5, 0] },
      characters: ['nico'],
      choreography: 'kinetic_type_outro',
    },

    // END CARD (250-271s) - Logo, botón suscribir
    {
      id: 'endcard',
      type: 'endcard',
      start: 250,
      end: 271,
      duration: 21,
      lyrics: [],
      camera: { position: [0, 2, 10], target: [0, 1.5, 0] },
      characters: [],
      choreography: 'end_card',
    },
  ],

  // Coreografías predefinidas
  choreographies: {
    nico_bounce_dance: (nico, time) => {
      // Nico rebota al ritmo (120 BPM = 0.5s por beat)
      const beat = 0.5;
      const phase = (time * 2) % 4;
      if (phase < 0.5) {
        nico.position.y = 0.1 * Math.sin(time * 4 * Math.PI);
        nico.scale.y = 1 + 0.1 * Math.sin(time * 4 * Math.PI);
      }
    },

    nico_count_stars: (nico, time) => {
      // Nico mira arriba, cuenta con pata
      nico.userData.head.rotation.x = -0.3 * Math.sin(time);
      // Pata delantera sube/baja contando
      nico.userData.legs[0].rotation.x = -0.5 * Math.sin(time * 2);
    },

    bunny_hop_nico_smile: (nico, bunny, time) => {
      // Conejito salta cada 2 beats
      if (Math.floor(time * 2) % 2 === 0) {
        bunny.position.y = 0.5;
      }
      // Nico sonríe
    },

    both_dance: (nico, bunny, time) => {
      // Ambos rebotan sincronizados
      const bounce = 0.15 * Math.sin(time * 4 * Math.PI);
      nico.position.y = bounce;
      bunny.position.y = bounce;
    },

    bird_appears_nico_follows: (nico, bird, time) => {
      // Pajarito baja del cielo
      bird.position.y = 5 - time * 0.3;
      // Nico mira al pajarito
      nico.userData.head.lookAt(bird.position);
    },

    journey_sequence: (nico, bird, turtle, time) => {
      // Secuencia de viaje: caminan, río, mariposas, tortuga
      const phase = (time - 100) / 18; // 0-1
      if (phase < 0.3) {
        // Caminando
        nico.position.x = -5 + phase * 16;
        bird.position.x = -5 + phase * 16;
      } else if (phase < 0.6) {
        // Río
      } else if (phase < 0.8) {
        // Mariposas
      } else {
        // Ayudan tortuga
      }
    },

    group_dance: (nico, bird, turtle, bunny, time) => {
      const chars = [nico, bird, turtle, bunny].filter(c => c);
      chars.forEach((c, i) => {
        const delay = i * 0.2;
        c.position.y = 0.1 * Math.sin((time + delay) * 4 * Math.PI);
      });
    },

    mountain_top_stars: (nico, bird, time) => {
      // Cámara se aleja, estrellas aparecen
      nico.position.y = 0.2 * Math.sin(time);
      // Estrellas se animan desde three-core
    },

    wisdom_moment: (nico, bird, time) => {
      // Momento tranquilo, Nico escucha
      nico.userData.head.rotation.y = 0.1 * Math.sin(time);
    },

    emotional_dance: (nico, bird, time) => {
      // Más lento, emotivo
      nico.position.y = 0.1 * Math.sin(time * 2 * Math.PI);
      bird.position.y = 2 + 0.1 * Math.sin(time * 2 * Math.PI);
    },

    gift_return_home: (nico, bird, time) => {
      // Pajarito da estrella, Nico abraza
      if (time > 186) {
        nico.userData.head.rotation.x = -0.2;
      }
    },

    group_empowerment: (nico, bunny, turtle, bird, time) => {
      // Todos juntos, gesto de "tú puedes"
      nico.userData.legs[0].rotation.x = -0.3;
    },

    grand_finale: (nico, bird, bunny, turtle, time) => {
      // Todos bailan, confeti, cámara gira
      const chars = [nico, bird, bunny, turtle].filter(c => c);
      chars.forEach((c, i) => {
        c.rotation.y = (time * 0.2 + i) % (Math.PI * 2);
        c.position.y = 0.2 * Math.sin(time * 3 * Math.PI + i);
      });
    },

    kinetic_type_outro: (nico, time) => {
      // Texto aparece palabra por palabra en pantalla
      // Nico mira a cámara
      nico.userData.head.lookAt(new THREE.Vector3(0, 1.5, 10));
    },

    end_card: (nico, time) => {
      // Logo, botón pulse
    },
  },
};

export default SONG_STRUCTURE;