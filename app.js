/* =========================================================
   MI RUTINA GYM — lógica principal
   Todo se guarda en localStorage: funciona 100% offline
   ========================================================= */

const WORK = 40;   // segundos de trabajo por ejercicio
const REST = 15;   // segundos de descanso entre ejercicios

/* ---------- Equipo disponible (marca/desmarca cada día) ---------- */
const EQUIPMENT_OPTIONS = [
  { id: 'bodyweight',        label: 'Peso corporal',        icon: '🤸' },
  { id: 'dumbbells',         label: 'Mancuernas',           icon: '🏋️' },
  { id: 'barbell_rack',      label: 'Barra + Rack',         icon: '🏗️' },
  { id: 'bench',             label: 'Banca',                icon: '🛋️' },
  { id: 'cable_machine',     label: 'Polea / Cable',        icon: '🪢' },
  { id: 'leg_machine',       label: 'Máquina de pierna',    icon: '🦵' },
  { id: 'kettlebell',        label: 'Kettlebell',           icon: '🔔' },
  { id: 'yoga_ball',         label: 'Pelota de yoga / Fitball', icon: '🔵' },
  { id: 'resistance_band',   label: 'Banda elástica',       icon: '➰' },
  { id: 'pull_up_bar',       label: 'Barra de dominadas',   icon: '➖' },
  { id: 'elliptical_cardio', label: 'Elíptica / Cardio',    icon: '🚴' },
];
const COMPLETE_GYM_EQUIPMENT = EQUIPMENT_OPTIONS.map(item=>item.id);

/* ---------- Grupos musculares (qué te sientes list @  para trabajar hoy) ---------- */
const MUSCLE_GROUPS = [
  { id: 'piernas',  label: 'Piernas',        icon: '🦵' },
  { id: 'pecho',    label: 'Pecho',          icon: '💪' },
  { id: 'espalda',  label: 'Espalda',        icon: '🔙' },
  { id: 'hombros',  label: 'Hombros',        icon: '🤷' },
  { id: 'brazos',   label: 'Brazos',         icon: '💪' },
  { id: 'core',     label: 'Core',           icon: '🧘' },
  { id: 'cardio',   label: 'Cardio',         icon: '🚴' },
];

/* ---------- Check-in: cómo te sientes + dolor por zona ---------- */
const FEELING_OPTIONS = [
  { id: 'cansado',  label: 'Cansado',      icon: '😞' },
  { id: 'normal',   label: 'Normal',       icon: '😐' },
  { id: 'energico', label: 'Con energía',  icon: '😊' },
];
const PAIN_ZONES = [
  { id: 'piernas',      label: 'Piernas',       icon: '🦵' },
  { id: 'espalda_baja', label: 'Espalda baja',  icon: '🔙' },
  { id: 'hombros',      label: 'Hombros',       icon: '🤷' },
  { id: 'rodillas',     label: 'Rodillas',      icon: '🦴' },
  { id: 'muñecas',      label: 'Muñecas',       icon: '✋' },
  { id: 'cuello',       label: 'Cuello',        icon: '🙆' },
  { id: 'ninguno',      label: 'Ninguno',       icon: '✅' },
];
// Ejercicios que se excluyen de la rutina si hay dolor marcado en esa zona
// (criterio biomecánico general, no una recomendación clínica).
const PAIN_EXERCISE_EXCLUSIONS = {
  rodillas:      ['ball_wall_squat','ball_leg_curl','squat_barbell','lunge_db','bw_squat','bw_lunge','goblet_squat','burpee','front_squat_barbell','barbell_hip_thrust','barbell_deadlift','bulgarian_split_squat_db','step_up_db','calf_raise_db','sumo_squat_db','cable_pull_through','cable_kickback','leg_press_machine','calf_raise_machine','hip_abduction_machine','hip_adduction_machine','kb_deadlift','kb_reverse_lunge','band_squat','band_lateral_walk','reverse_lunge_bw','wall_sit','calf_raise_bw','single_leg_glute_bridge','jumping_jacks','high_knees','db_push_press','db_front_squat','db_split_squat','side_lunge','jump_squat'],
  espalda_baja:  ['ball_leg_curl','ball_glute_bridge','ball_crunch','ball_plank','ball_dead_bug','rdl_barbell','rdl_db','row_barbell','kb_swing','burpee','superman','barbell_hip_thrust','barbell_deadlift','db_chest_supported_row','cable_pull_through','cable_woodchop','kb_deadlift','kb_row','band_row','band_pull_apart','db_bent_over_row','renegade_row','db_face_pull','russian_twist','db_side_bend','v_ups','hollow_hold','ball_back_extension'],
  hombros:       ['ball_plank','ohp_barbell','shoulder_press_db','pull_up','lat_pulldown','db_lateral_raise','db_rear_delt_fly','db_arnold_press','cable_reverse_fly','cable_lateral_raise','kb_press','band_shoulder_press','band_lateral_raise','chin_up','scapular_pull','pike_pushup','db_pullover','incline_db_press','incline_db_fly','ball_pushup','decline_pushup','wide_pushup','band_pushup','db_front_raise','db_upright_row','db_push_press','side_lying_lateral_raise','incline_db_curl','db_skull_crusher','ball_knee_tuck'],
  muñecas:       ['pushup','plank','mountain_climber','burpee','bench_press_db','barbell_bench_press','db_floor_press','db_fly','kb_floor_press','diamond_pushup','bench_tricep_dip','side_plank','hanging_knee_raise','renegade_row','incline_db_press','ball_pushup','decline_pushup','wide_pushup','band_pushup','zottman_curl','db_reverse_curl','close_grip_db_press','ball_knee_tuck'],
  cuello:        ['ball_crunch','ohp_barbell','pull_up','shoulder_press_db','db_arnold_press','kb_press','band_shoulder_press','chin_up','scapular_pull','pike_pushup','db_shrug','db_upright_row','db_push_press'],
};
// Mapeo más amplio zona -> grupo, solo para el aviso visual en la pantalla de grupos
// (la exclusión real de ejercicios ya la garantiza PAIN_EXERCISE_EXCLUSIONS).
const PAIN_GROUP_WARNING = {
  rodillas: ['piernas'],
  espalda_baja: ['espalda'],
  hombros: ['hombros'],
  muñecas: ['brazos','pecho'],
  cuello: ['hombros'],
};

/* ---------- Ilustración: fotos reales (free-exercise-db, dominio público) ---------- */
// Cada ejercicio con foto tiene exercises/<id>/0.jpg (inicio) y 1.jpg (final).
// Los ejercicios sin foto específica usan el dibujo SVG de respaldo.
const NO_PHOTO = new Set([
  'db_bent_over_row', 'db_pullover', 'renegade_row', 'db_shrug', 'incline_db_press', 'incline_db_fly', 'db_svend_press', 'ball_pushup', 'decline_pushup', 'wide_pushup', 'band_pushup', 'db_front_raise', 'db_upright_row', 'db_push_press', 'db_face_pull', 'side_lying_lateral_raise', 'band_external_rotation', 'concentration_curl', 'incline_db_curl', 'zottman_curl', 'db_reverse_curl', 'cross_body_hammer_curl', 'db_skull_crusher', 'close_grip_db_press', 'db_front_squat', 'db_hip_thrust', 'db_split_squat', 'side_lunge', 'band_glute_bridge', 'band_clamshell', 'russian_twist', 'db_side_bend', 'v_ups', 'hollow_hold', 'band_pallof_press', 'ball_knee_tuck', 'reverse_crunch', 'jump_squat',
  'band_row', 'band_chest_press', 'burpee',
  'front_squat_barbell', 'barbell_hip_thrust', 'barbell_deadlift', 'barbell_bench_press', 'barbell_curl',
  'db_floor_press', 'db_fly', 'db_chest_supported_row', 'db_lateral_raise', 'db_rear_delt_fly', 'db_arnold_press',
  'hammer_curl_db', 'overhead_tricep_db', 'tricep_kickback_db', 'bulgarian_split_squat_db', 'step_up_db', 'calf_raise_db', 'sumo_squat_db',
  'cable_fly', 'cable_reverse_fly', 'cable_lateral_raise', 'cable_pull_through', 'cable_kickback', 'cable_hammer_curl', 'cable_woodchop',
  'leg_press_machine', 'calf_raise_machine', 'hip_abduction_machine', 'hip_adduction_machine',
  'kb_deadlift', 'kb_reverse_lunge', 'kb_press', 'kb_row', 'kb_floor_press', 'kb_halo',
  'band_squat', 'band_lateral_walk', 'band_shoulder_press', 'band_lateral_raise', 'band_curl', 'band_tricep_extension', 'band_pull_apart',
  'chin_up', 'hanging_knee_raise', 'scapular_pull',
  'reverse_lunge_bw', 'wall_sit', 'calf_raise_bw', 'single_leg_glute_bridge', 'pike_pushup', 'diamond_pushup', 'bench_tricep_dip',
  'dead_bug', 'bicycle_crunch', 'side_plank', 'leg_raise', 'bird_dog', 'jumping_jacks', 'high_knees'
]);

// Ilustraciones del catálogo libre RepDB para ejercicios que no tenían foto propia. El catálogo
// ofrece imágenes consistentes de inicio/final; el crédito visible aparece en Ajustes.
const REPDB_IMAGE_SLUGS = {
  db_bent_over_row:'bent-over-db-row', db_pullover:'db-pullover', renegade_row:'renegade-row', db_shrug:'db-shrug', incline_db_press:'incline-db-press', incline_db_fly:'incline-dumbbell-fly', db_svend_press:'db-svend-press', ball_pushup:'stability-ball-push-up', decline_pushup:'decline-push-up', wide_pushup:'wide-grip-push-ups', band_pushup:'banded-push-up', db_front_raise:'dumbbell-front-raise', db_upright_row:'dumbbell-upright-row', db_push_press:'dumbbell-push-press', db_face_pull:'dumbbell-face-pull', side_lying_lateral_raise:'side-lying-lateral-raise', band_external_rotation:'band-shoulder-external-rotation', concentration_curl:'concentration-curl', incline_db_curl:'incline-db-curl', zottman_curl:'zottman-curl', db_reverse_curl:'db-reverse-curl', cross_body_hammer_curl:'cross-body-hammer-curl', db_skull_crusher:'db-skull-crusher', close_grip_db_press:'close-grip-db-bench-press', db_front_squat:'dumbbell-front-squat', db_hip_thrust:'dumbbell-hip-thrust', db_split_squat:'dumbbell-split-squat', side_lunge:'side-lunge', band_glute_bridge:'banded-glute-bridge', band_clamshell:'banded-clamshell', russian_twist:'russian-twist', db_side_bend:'dumbbell-side-bend', v_ups:'v-ups', hollow_hold:'hollow-body-hold', band_pallof_press:'banded-pallof-press', ball_knee_tuck:'stability-ball-knee-tuck', reverse_crunch:'reverse-crunches', jump_squat:'jump-squat',
  band_row:'banded-standing-row', band_chest_press:'cable-chest-press', burpee:'burpees',
  front_squat_barbell:'front-squat', barbell_hip_thrust:'hip-thrust', barbell_deadlift:'deadlift', barbell_bench_press:'bench-press', barbell_curl:'barbell-curl',
  db_floor_press:'dumbbell-floor-press', db_fly:'db-fly', db_chest_supported_row:'chest-supported-db-row', db_lateral_raise:'seated-dumbbell-lateral-raise', db_rear_delt_fly:'dumbbell-reverse-fly', db_arnold_press:'arnold-press',
  hammer_curl_db:'hammer-curl', overhead_tricep_db:'overhead-tricep-extension', tricep_kickback_db:'tricep-kickback', bulgarian_split_squat_db:'bulgarian-split-squat', step_up_db:'step-ups', calf_raise_db:'dumbbell-calf-raise', sumo_squat_db:'db-sumo-squat',
  cable_fly:'cable-fly', cable_reverse_fly:'rear-delt-fly', cable_lateral_raise:'cable-lateral-raise', cable_pull_through:'hip-thrust', cable_kickback:'cable-kickback', cable_hammer_curl:'cable-hammer-curl', cable_woodchop:'cable-crunch',
  leg_press_machine:'leg-press', calf_raise_machine:'machine-calf-raise', hip_abduction_machine:'hip-abduction', hip_adduction_machine:'hip-adduction',
  kb_deadlift:'kettlebell-deadlift', kb_reverse_lunge:'kettlebell-reverse-lunge', kb_press:'double-kettlebell-overhead-press', kb_row:'one-arm-kettlebell-row', kb_floor_press:'kettlebell-floor-press', kb_halo:'kettlebell-halo',
  band_squat:'banded-squat', band_lateral_walk:'banded-lateral-walk', band_shoulder_press:'banded-overhead-press', band_lateral_raise:'bodyweight-lateral-raise', band_curl:'banded-standing-curl', band_tricep_extension:'tricep-pushdown', band_pull_apart:'band-pull-apart',
  chin_up:'chin-ups', hanging_knee_raise:'hanging-knee-raise', scapular_pull:'scapular-pull-ups',
  reverse_lunge_bw:'bodyweight-reverse-lunge', wall_sit:'wall-sit', calf_raise_bw:'bodyweight-calf-raise', single_leg_glute_bridge:'single-leg-glute-bridge', pike_pushup:'pike-push-ups', diamond_pushup:'diamond-push-ups', bench_tricep_dip:'bench-dips',
  dead_bug:'dead-bug', bicycle_crunch:'bicycle-crunch', side_plank:'side-plank', leg_raise:'lying-leg-raise', bird_dog:'bird-dog', jumping_jacks:'jumping-jacks', high_knees:'high-knees'
};
// Las ilustraciones de pelota usan el catálogo específico de Stability Ball de
// RepDB. Se mantienen separadas porque nuestros identificadores locales están
// en español y no coinciden siempre con el slug del catálogo.
const BALL_IMAGE_SLUGS = {
  ball_wall_squat: 'stability-ball-wall-squat',
  ball_leg_curl: 'ball-leg-curl',
  ball_glute_bridge: 'stability-ball-hip-bridge',
  // La variante de manos sobre la pelota es la referencia más clara para la
  // plancha asistida: muestra el mismo apoyo inestable y alineación corporal.
  ball_plank: 'stability-ball-push-up-hands-on-ball',
  // RepDB ilustra el patrón exacto de dead bug; la pelota se explica en la guía.
  ball_dead_bug: 'dead-bug'
};
const BALL_EXERCISE_PHOTOS = {
  ball_wall_squat: '/img/free/Weighted_Ball_Side_Bend/0.jpg',
  ball_leg_curl: '/img/free/Ball_Leg_Curl/0.jpg',
  ball_glute_bridge: '/img/free/Exercise_Ball_Pull-In/0.jpg',
  ball_crunch: '/img/free/Exercise_Ball_Crunch/0.jpg',
  ball_plank: '/img/free/Push_Press/0.jpg',
  ball_dead_bug: '/img/free/Exercise_Ball_Pull-In/0.jpg',
  ball_pike: '/img/free/Push_Press/0.jpg',
  ball_lateral_rollout: '/img/free/Exercise_Ball_Pull-In/0.jpg',
  ball_hamstring_bridge: '/img/free/Ball_Leg_Curl/0.jpg',
  ball_back_extension: '/img/free/Weighted_Ball_Hyperextension/0.jpg',
  ball_adductor_squeeze: '/img/free/Weighted_Ball_Side_Bend/0.jpg'
};
// Free Exercise DB aporta las dos fotos del crunch sobre pelota, una variante
// que no está disponible como tal en RepDB.
const BALL_PHOTO_URLS = {
  ball_crunch: {
    start: '/img/free/Exercise_Ball_Crunch/0.jpg',
    peak: '/img/free/Exercise_Ball_Crunch/1.jpg'
  }
};
const REPDB_SINGLE_POSE = new Set(['burpees','wall-sit','side-plank','high-knees','hollow-body-hold']);
function repdbImageUrl(ex, phase){
  const slug = BALL_IMAGE_SLUGS[ex.id] || REPDB_IMAGE_SLUGS[ex.id];
  if(!slug) return null;
  const suffix = REPDB_SINGLE_POSE.has(slug) ? 'main' : phase;
  return `/img/repdb/${slug}-${suffix}.webp`;
}

// Dirección del movimiento para la flecha, por ejercicio (solo los que tienen foto).
const EX_DIRECTION = {
  squat_barbell:'down', rdl_barbell:'down', ohp_barbell:'up', row_barbell:'pull',
  shoulder_press_db:'up', curl_db:'up', bench_press_db:'up', row_one_arm_db:'pull',
  lunge_db:'down', rdl_db:'down', leg_curl_machine:'pull', leg_ext_machine:'up',
  cable_row:'pull', lat_pulldown:'pull', cable_chest_press:'push', cable_curl:'up',
  cable_tricep:'down', face_pull:'pull', kb_swing:'up', goblet_squat:'down',
  pull_up:'up', pushup:'up', bw_squat:'down', bw_lunge:'down',
  glute_bridge:'up', superman:'up',
  // elliptical, plank, mountain_climber: sin flecha (movimiento cíclico o sostenido)
};

function arrowIcon(dir){
  const c = 'var(--accent)';
  if(dir==='down') return `<svg viewBox="0 0 22 64"><path d="M8 4 C 18 18, 18 46, 10 60" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M3 51 L10 62 L17 50" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  if(dir==='up') return `<svg viewBox="0 0 22 64"><path d="M10 60 C 18 46, 18 18, 8 4" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M17 14 L10 2 L3 14" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  if(dir==='push') return `<svg viewBox="0 0 22 64"><path d="M4 14 C 16 24, 16 40, 4 50" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M8 42 L18 54 L8 60" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return `<svg viewBox="0 0 22 64"><path d="M18 14 C 6 24, 6 40, 18 50" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M14 42 L4 54 L14 60" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`; // pull
}

function renderIllustration(ex){
  const dir = EX_DIRECTION[ex.id];
  const arrow = dir ? `<div class="illus-arrow">${arrowIcon(dir)}</div>` : `<div class="illus-arrow"></div>`;
  let frameA, frameB;
  const ballPhoto = BALL_EXERCISE_PHOTOS[ex.id];
  const ballPhotos = BALL_PHOTO_URLS[ex.id];
  const repdbStart = repdbImageUrl(ex, 'start');
  const repdbPeak = repdbImageUrl(ex, 'peak');
  if(ballPhoto){
    frameA = `<img src="${ballPhoto}" alt="${ex.name}" loading="lazy">`;
    frameB = `<img src="${ballPhoto}" alt="${ex.name}" loading="lazy">`;
  } else if(ballPhotos){
    frameA = `<img src="${ballPhotos.start}" alt="${ex.name} - inicio" loading="lazy">`;
    frameB = `<img src="${ballPhotos.peak}" alt="${ex.name} - final" loading="lazy">`;
  } else if(repdbStart && repdbPeak){
    frameA = `<img src="${repdbStart}" alt="${ex.name} - inicio" loading="lazy">`;
    frameB = `<img src="${repdbPeak}" alt="${ex.name} - final" loading="lazy">`;
  } else if(NO_PHOTO.has(ex.id)){
    const svgs = FALLBACK_POSES[ex.pose]('#eae6dd', '#ffb020');
    const parts = svgs.trim().split('</svg>').filter(s=>s.trim()).map(s=>s+'</svg>');
    frameA = parts[0] || ''; frameB = parts[1] || '';
  } else {
    frameA = `<img src="exercises/${ex.id}/0.jpg" alt="${ex.name} - inicio" loading="lazy">`;
    frameB = `<img src="exercises/${ex.id}/1.jpg" alt="${ex.name} - final" loading="lazy">`;
  }
  return `
    <div class="photo-pair">
      <div class="photo-frame">${frameA}<div class="pose-tag">Inicio</div></div>
      ${arrow}
      <div class="photo-frame final">${frameB}<div class="pose-tag final">Final</div></div>
    </div>`;
}

function renderExerciseThumbnail(ex){
  const ballPhoto = BALL_EXERCISE_PHOTOS[ex.id];
  const ballPhotos = BALL_PHOTO_URLS[ex.id];
  if(ballPhoto) return `<img src="${ballPhoto}" alt="${ex.name}" loading="lazy">`;
  if(ballPhotos) return `<img src="${ballPhotos.start}" alt="${ex.name}" loading="lazy">`;
  const repdbStart = repdbImageUrl(ex, 'start');
  if(repdbStart) return `<img src="${repdbStart}" alt="" loading="lazy">`;
  if(NO_PHOTO.has(ex.id)) return `<span class="thumbnail-fallback" aria-hidden="true">🏋️</span>`;
  return `<img src="exercises/${ex.id}/0.jpg" alt="" loading="lazy">`;
}

/* ---------- Respaldo SVG: solo para ejercicios sin foto confiable disponible ---------- */
const FALLBACK_POSES = {
  press_horizontal: (a,b)=>`
    <svg viewBox="0 0 70 90"><ellipse cx="35" cy="55" rx="28" ry="6" fill="${a}" opacity="0.4"/>
    <circle cx="35" cy="30" r="7" fill="${a}"/>
    <line x1="35" y1="37" x2="35" y2="55" stroke="${a}" stroke-width="5" stroke-linecap="round"/>
    <line x1="35" y1="40" x2="15" y2="32" stroke="${a}" stroke-width="4" stroke-linecap="round"/>
    <line x1="35" y1="40" x2="55" y2="32" stroke="${a}" stroke-width="4" stroke-linecap="round"/></svg>
    <svg viewBox="0 0 70 90"><ellipse cx="35" cy="55" rx="28" ry="6" fill="${b}" opacity="0.4"/>
    <circle cx="35" cy="30" r="7" fill="${b}"/>
    <line x1="35" y1="37" x2="35" y2="55" stroke="${b}" stroke-width="5" stroke-linecap="round"/>
    <line x1="35" y1="42" x2="20" y2="55" stroke="${b}" stroke-width="4" stroke-linecap="round"/>
    <line x1="35" y1="42" x2="50" y2="55" stroke="${b}" stroke-width="4" stroke-linecap="round"/></svg>`,
  row: (a,b)=>`
    <svg viewBox="0 0 70 90"><circle cx="38" cy="18" r="7" fill="${a}"/>
    <line x1="38" y1="25" x2="38" y2="55" stroke="${a}" stroke-width="5" stroke-linecap="round"/>
    <line x1="38" y1="30" x2="55" y2="55" stroke="${a}" stroke-width="4" stroke-linecap="round"/>
    <line x1="38" y1="55" x2="30" y2="82" stroke="${a}" stroke-width="5" stroke-linecap="round"/>
    <line x1="38" y1="55" x2="46" y2="82" stroke="${a}" stroke-width="5" stroke-linecap="round"/></svg>
    <svg viewBox="0 0 70 90"><circle cx="38" cy="18" r="7" fill="${b}"/>
    <line x1="38" y1="25" x2="38" y2="55" stroke="${b}" stroke-width="5" stroke-linecap="round"/>
    <line x1="38" y1="30" x2="18" y2="34" stroke="${b}" stroke-width="4" stroke-linecap="round"/>
    <line x1="38" y1="55" x2="30" y2="82" stroke="${b}" stroke-width="5" stroke-linecap="round"/>
    <line x1="38" y1="55" x2="46" y2="82" stroke="${b}" stroke-width="5" stroke-linecap="round"/></svg>`,
  cardio: (a,b)=>`
    <svg viewBox="0 0 70 90"><circle cx="26" cy="20" r="7" fill="${a}"/>
    <line x1="26" y1="27" x2="30" y2="50" stroke="${a}" stroke-width="5" stroke-linecap="round"/>
    <line x1="30" y1="50" x2="18" y2="45" stroke="${a}" stroke-width="4" stroke-linecap="round"/>
    <line x1="30" y1="50" x2="45" y2="70" stroke="${a}" stroke-width="5" stroke-linecap="round"/>
    <line x1="30" y1="50" x2="15" y2="75" stroke="${a}" stroke-width="5" stroke-linecap="round"/></svg>
    <svg viewBox="0 0 70 90"><circle cx="40" cy="20" r="7" fill="${b}"/>
    <line x1="40" y1="27" x2="34" y2="50" stroke="${b}" stroke-width="5" stroke-linecap="round"/>
    <line x1="34" y1="50" x2="55" y2="42" stroke="${b}" stroke-width="4" stroke-linecap="round"/>
    <line x1="34" y1="50" x2="20" y2="72" stroke="${b}" stroke-width="5" stroke-linecap="round"/>
    <line x1="34" y1="50" x2="50" y2="78" stroke="${b}" stroke-width="5" stroke-linecap="round"/></svg>`,
};

/* ---------- Base de ejercicios ---------- */
// equip: lista de equipo con el que se puede hacer (basta con tener UNO de la lista)
const EXERCISES = [
  { id:'ball_wall_squat', name:'Sentadilla con pelota en pared', group:'piernas', equip:['yoga_ball'], sets:3, reps:'12 reps', pose:'squat',
    desc:'Coloca la pelota entre la espalda y una pared, con los pies un poco adelantados. Baja flexionando las rodillas hasta donde mantengas el control y vuelve a subir, sin perder el apoyo de la pelota.' },
  { id:'ball_leg_curl', name:'Curl femoral con pelota', group:'piernas', equip:['yoga_ball'], sets:3, reps:'10 reps', pose:'extension',
    desc:'Boca arriba, apoya los talones en la pelota y los brazos en el piso. Eleva la cadera y acerca la pelota doblando las rodillas; estira las piernas lentamente sin arquear la espalda.' },
  { id:'ball_glute_bridge', name:'Puente de glúteos con pelota', group:'piernas', equip:['yoga_ball'], sets:3, reps:'12 reps', pose:'hinge',
    desc:'Boca arriba, apoya las pantorrillas en la pelota y los brazos en el piso. Eleva la cadera apretando los glúteos hasta alinear el tronco con las piernas; baja con control.' },
  { id:'ball_crunch', name:'Abdominal corto sobre pelota', group:'core', equip:['yoga_ball'], sets:3, reps:'12 reps', pose:'core_dynamic',
    desc:'Apoya la zona media de la espalda en la pelota, con los pies separados y firmes en el piso. Cruza los brazos sobre el pecho, eleva ligeramente los hombros contrayendo el abdomen y vuelve despacio.' },
  { id:'ball_plank', name:'Plancha con antebrazos en pelota', group:'core', equip:['yoga_ball'], sets:3, reps:'20-30 seg', pose:'plank',
    desc:'Apoya los antebrazos en la pelota y separa los pies para ganar estabilidad. Mantén el abdomen firme y el cuerpo alineado, sin hundir la cintura ni dejar que la pelota se aleje.' },
  { id:'ball_dead_bug', name:'Dead bug con pelota', group:'core', equip:['yoga_ball'], sets:3, reps:'8 reps c/lado', pose:'core_dynamic',
    desc:'Boca arriba, sujeta la pelota entre las manos y las rodillas elevadas. Extiende lentamente un brazo y la pierna contraria mientras mantienes la pelota con los otros dos apoyos. Alterna sin despegar la zona lumbar del piso.' },
  { id:'ball_pike', name:'Pike con pelota', group:'hombros', equip:['yoga_ball'], sets:3, reps:'6-8 reps', pose:'press_overhead',
    desc:'Coloca los pies sobre la pelota, eleva la cadera y lleva el pecho hacia las manos manteniendo el abdomen firme.' },
  { id:'ball_lateral_rollout', name:'Deslizamiento lateral con pelota', group:'core', equip:['yoga_ball'], sets:3, reps:'8 reps c/lado', pose:'plank',
    desc:'Desde rodillas o plancha, rueda la pelota hacia un lado y vuelve usando el abdomen, sin girar la cadera.' },
  { id:'ball_hamstring_bridge', name:'Puente de isquios con pelota', group:'piernas', equip:['yoga_ball'], sets:3, reps:'10 reps', pose:'hinge',
    desc:'Apoya los talones sobre la pelota, eleva la cadera y acerca la pelota hacia los glúteos con control.' },
  { id:'ball_back_extension', name:'Extensión lumbar sobre pelota', group:'espalda', equip:['yoga_ball'], sets:3, reps:'10 reps', pose:'hinge',
    desc:'Apoya el abdomen sobre la pelota, eleva el pecho suavemente y mantén el cuello alineado, sin hiperextender.' },
  { id:'ball_adductor_squeeze', name:'Apretón de pelota entre rodillas', group:'piernas', equip:['yoga_ball'], sets:3, reps:'12 reps', pose:'core_dynamic',
    desc:'Aprieta la pelota entre las rodillas mientras elevas ligeramente la pelvis; pausa y relaja sin perder el control.' },
  { id:'squat_barbell', name:'Sentadilla con barra', group:'piernas', equip:['barbell_rack'], sets:3, reps:'10 reps', pose:'squat',
    desc:'Pies al ancho de hombros, barra sobre la espalda alta. Baja hasta que los muslos queden paralelos al piso y empuja con los talones para subir.' },
  { id:'rdl_barbell', name:'Peso muerto rumano con barra', group:'piernas', equip:['barbell_rack'], sets:3, reps:'10 reps', pose:'hinge',
    desc:'Rodillas semi-flexionadas, baja la barra pegada a las piernas manteniendo la espalda recta. Siente el estiramiento en isquiotibiales.' },
  { id:'ohp_barbell', name:'Press militar con barra', group:'hombros', equip:['barbell_rack'], sets:3, reps:'8 reps', pose:'press_overhead',
    desc:'De pie, barra a la altura de clavícula. Empuja hacia arriba sin arquear la espalda, baja con control.' },
  { id:'row_barbell', name:'Remo con barra', group:'espalda', equip:['barbell_rack'], sets:3, reps:'10 reps', pose:'row',
    desc:'Torso inclinado ~45°, jala la barra hacia el abdomen apretando los omóplatos, baja controlado.' },
  { id:'shoulder_press_db', name:'Press de hombro con mancuernas', group:'hombros', equip:['dumbbells'], sets:3, reps:'10 reps', pose:'press_overhead',
    desc:'Sentado o de pie, mancuernas a la altura de los hombros. Empuja hacia arriba sin bloquear del todo los codos.' },
  { id:'curl_db', name:'Curl de bíceps con mancuernas', group:'brazos', equip:['dumbbells'], sets:3, reps:'12 reps', pose:'curl',
    desc:'Codos pegados al torso, sube la mancuerna contrayendo el bíceps, baja lento sin balancear el cuerpo.' },
  { id:'bench_press_db', name:'Press de banca con mancuernas', group:'pecho', equip:['dumbbells','bench'], sets:3, reps:'10 reps', pose:'press_horizontal',
    desc:'Acostado en la banca, empuja las mancuernas hacia arriba juntándolas ligeramente arriba, baja controlado.' },
  { id:'row_one_arm_db', name:'Remo a una mano con mancuerna', group:'espalda', equip:['dumbbells','bench'], sets:3, reps:'10 reps c/lado', pose:'row',
    desc:'Apoya rodilla y mano en la banca, jala la mancuerna hacia la cadera apretando el omóplato.' },
  { id:'lunge_db', name:'Zancadas con mancuernas', group:'piernas', equip:['dumbbells'], sets:3, reps:'10 reps c/pierna', pose:'squat',
    desc:'Da un paso al frente, baja la rodilla trasera casi al piso, empuja con el talón delantero para volver.' },
  { id:'rdl_db', name:'Peso muerto rumano con mancuernas', group:'piernas', equip:['dumbbells'], sets:3, reps:'10 reps', pose:'hinge',
    desc:'Igual que con barra: cadera atrás, espalda recta, baja las mancuernas pegadas a las piernas.' },
  { id:'leg_curl_machine', name:'Curl femoral en máquina', group:'piernas', equip:['leg_machine'], sets:3, reps:'12 reps', pose:'extension',
    desc:'Espalda apoyada, flexiona la rodilla llevando el rodillo hacia los glúteos, controla la bajada.' },
  { id:'leg_ext_machine', name:'Extensión de cuádriceps en máquina', group:'piernas', equip:['leg_machine'], sets:3, reps:'12 reps', pose:'extension',
    desc:'Extiende la rodilla contra el rodillo, aprieta arriba un segundo y baja despacio.' },
  { id:'cable_row', name:'Remo en polea', group:'espalda', equip:['cable_machine'], sets:3, reps:'10 reps', pose:'row',
    desc:'Espalda recta, jala hacia el abdomen apretando los omóplatos entre sí, evita balancear el torso.' },
  { id:'lat_pulldown', name:'Jalón al pecho en polea', group:'espalda', equip:['cable_machine'], sets:3, reps:'10 reps', pose:'pull_vertical',
    desc:'Agarre ancho, jala la barra hacia la parte alta del pecho llevando los codos hacia abajo y atrás.' },
  { id:'cable_chest_press', name:'Press de pecho en polea', group:'pecho', equip:['cable_machine'], sets:3, reps:'10 reps', pose:'press_horizontal',
    desc:'Poleas a la altura del pecho, empuja hacia el frente juntando las manos, controla el regreso.' },
  { id:'cable_curl', name:'Curl de bíceps en polea', group:'brazos', equip:['cable_machine'], sets:3, reps:'12 reps', pose:'curl',
    desc:'Codos fijos a los costados, sube la cuerda o barra contrayendo el bíceps.' },
  { id:'cable_tricep', name:'Extensión de tríceps en polea', group:'brazos', equip:['cable_machine'], sets:3, reps:'12 reps', pose:'extension',
    desc:'Codos pegados al torso, empuja la cuerda hacia abajo extendiendo el codo por completo.' },
  { id:'face_pull', name:'Face pull en polea', group:'hombros', equip:['cable_machine'], sets:3, reps:'12 reps', pose:'pull_vertical',
    desc:'Jala la cuerda hacia la cara separando las manos, codos altos, aprieta omóplatos.' },
  { id:'kb_swing', name:'Swing con kettlebell', group:'piernas', equip:['kettlebell'], sets:3, reps:'15 reps', pose:'hinge',
    desc:'Bisagra de cadera explosiva, el impulso viene de glúteos y caderas, no de los brazos.' },
  { id:'goblet_squat', name:'Sentadilla goblet con kettlebell', group:'piernas', equip:['kettlebell'], sets:3, reps:'12 reps', pose:'squat',
    desc:'Sostén la kettlebell frente al pecho, baja en sentadilla manteniendo el torso erguido.' },
  { id:'band_row', name:'Remo con banda elástica', group:'espalda', equip:['resistance_band'], sets:3, reps:'12 reps', pose:'row',
    desc:'Ancla la banda al frente, jala hacia el abdomen apretando los omóplatos.' },
  { id:'band_chest_press', name:'Press de pecho con banda', group:'pecho', equip:['resistance_band'], sets:3, reps:'12 reps', pose:'press_horizontal',
    desc:'Banda anclada detrás, empuja hacia el frente extendiendo los brazos con control.' },
  { id:'pull_up', name:'Dominadas', group:'espalda', equip:['pull_up_bar'], sets:3, reps:'6-8 reps', pose:'pull_vertical',
    desc:'Agarre firme, jala llevando el pecho hacia la barra, baja con control total.' },
  { id:'elliptical', name:'Elíptica', group:'cardio', equip:['elliptical_cardio'], sets:1, reps:'2 min', pose:'cardio',
    desc:'Ritmo moderado-alto, mantén el torso erguido y usa brazos y piernas por igual.' },
  { id:'pushup', name:'Flexiones', group:'pecho', equip:['bodyweight'], sets:3, reps:'12 reps', pose:'press_horizontal',
    desc:'Cuerpo recto de cabeza a talones, baja el pecho casi al piso y empuja de vuelta arriba.' },
  { id:'bw_squat', name:'Sentadilla sin peso', group:'piernas', equip:['bodyweight'], sets:3, reps:'15 reps', pose:'squat',
    desc:'Pies al ancho de hombros, baja como sentándote en una silla, rodillas alineadas con los pies.' },
  { id:'plank', name:'Plancha', group:'core', equip:['bodyweight'], sets:3, reps:'30-40 seg', pose:'plank',
    desc:'Cuerpo alineado en línea recta, abdomen contraído, evita que la cadera caiga o suba.' },
  { id:'bw_lunge', name:'Zancadas sin peso', group:'piernas', equip:['bodyweight'], sets:3, reps:'12 reps c/pierna', pose:'squat',
    desc:'Paso al frente, baja la rodilla trasera casi al piso, vuelve empujando con el talón delantero.' },
  { id:'burpee', name:'Burpees', group:'cardio', equip:['bodyweight'], sets:3, reps:'10 reps', pose:'cardio',
    desc:'De pie a plancha, flexión opcional, salta los pies hacia las manos y salta arriba.' },
  { id:'mountain_climber', name:'Mountain climbers', group:'core', equip:['bodyweight'], sets:3, reps:'30 seg', pose:'core_dynamic',
    desc:'En posición de plancha, lleva las rodillas al pecho alternando rápido, cadera estable.' },
  { id:'glute_bridge', name:'Puente de glúteo', group:'piernas', equip:['bodyweight'], sets:3, reps:'15 reps', pose:'hinge',
    desc:'Acostado boca arriba, empuja la cadera hacia arriba apretando los glúteos, baja con control.' },
  { id:'superman', name:'Superman', group:'core', equip:['bodyweight'], sets:3, reps:'12 reps', pose:'core_dynamic',
    desc:'Boca abajo, levanta brazos y piernas a la vez apretando la espalda baja, baja despacio.' },

  /* Barra + rack */
  { id:'front_squat_barbell', name:'Sentadilla frontal con barra', group:'piernas', equip:['barbell_rack'], sets:3, reps:'8-10 reps', pose:'squat', desc:'Apoya la barra sobre los hombros, mantén el pecho alto y baja con las rodillas alineadas a los pies.' },
  { id:'barbell_hip_thrust', name:'Hip thrust con barra', group:'piernas', equip:['barbell_rack','bench'], sets:3, reps:'10-12 reps', pose:'hinge', desc:'Apoya la espalda alta en la banca y empuja la cadera arriba apretando glúteos; evita arquear la zona lumbar.' },
  { id:'barbell_deadlift', name:'Peso muerto convencional con barra', group:'piernas', equip:['barbell_rack'], sets:3, reps:'6-8 reps', pose:'hinge', desc:'Barra cerca de las espinillas, pecho abierto y espalda neutra; empuja el piso para levantarte.' },
  { id:'barbell_bench_press', name:'Press de banca con barra', group:'pecho', equip:['barbell_rack','bench'], sets:3, reps:'8-10 reps', pose:'press_horizontal', desc:'Baja la barra con control hacia el pecho y empuja manteniendo los hombros estables sobre la banca.' },
  { id:'barbell_curl', name:'Curl de bíceps con barra', group:'brazos', equip:['barbell_rack'], sets:3, reps:'10-12 reps', pose:'curl', desc:'Mantén los codos cerca del torso y evita balancear la espalda al subir la barra.' },

  /* Mancuernas */
  { id:'db_floor_press', name:'Press en suelo con mancuernas', group:'pecho', equip:['dumbbells'], sets:3, reps:'10-12 reps', pose:'press_horizontal', desc:'Acostado en el suelo, baja hasta tocar suavemente los codos y empuja las mancuernas con control.' },
  { id:'db_fly', name:'Aperturas con mancuernas', group:'pecho', equip:['dumbbells','bench'], sets:3, reps:'10-12 reps', pose:'press_horizontal', desc:'Con ligera flexión de codos, abre los brazos y vuelve a juntar las mancuernas sin perder el control.' },
  { id:'db_chest_supported_row', name:'Remo inclinado con mancuernas', group:'espalda', equip:['dumbbells','bench'], sets:3, reps:'10 reps', pose:'row', desc:'Pecho apoyado en banca inclinada, lleva los codos atrás y aprieta los omóplatos.' },
  { id:'db_lateral_raise', name:'Elevaciones laterales', group:'hombros', equip:['dumbbells'], sets:3, reps:'12-15 reps', pose:'press_overhead', desc:'Eleva las mancuernas hacia los lados hasta la altura de hombros, sin encoger el cuello.' },
  { id:'db_rear_delt_fly', name:'Pájaros con mancuernas', group:'hombros', equip:['dumbbells'], sets:3, reps:'12-15 reps', pose:'row', desc:'Inclina el torso, abre los brazos hacia los lados y evita usar impulso de la espalda.' },
  { id:'db_arnold_press', name:'Press Arnold con mancuernas', group:'hombros', equip:['dumbbells'], sets:3, reps:'10 reps', pose:'press_overhead', desc:'Empieza con palmas hacia ti, rota al subir y termina con los brazos sobre los hombros.' },
  { id:'hammer_curl_db', name:'Curl martillo con mancuernas', group:'brazos', equip:['dumbbells'], sets:3, reps:'10-12 reps', pose:'curl', desc:'Mantén las palmas enfrentadas y sube sin mover los codos hacia delante.' },
  { id:'overhead_tricep_db', name:'Extensión de tríceps sobre cabeza', group:'brazos', equip:['dumbbells'], sets:3, reps:'10-12 reps', pose:'extension', desc:'Sostén una mancuerna arriba, flexiona los codos detrás de la cabeza y extiéndelos sin abrirlos demasiado.' },
  { id:'tricep_kickback_db', name:'Patada de tríceps con mancuerna', group:'brazos', equip:['dumbbells'], sets:3, reps:'12 reps c/lado', pose:'extension', desc:'Con torso inclinado y codo fijo atrás, extiende el brazo hasta contraer el tríceps.' },
  { id:'bulgarian_split_squat_db', name:'Sentadilla búlgara con mancuernas', group:'piernas', equip:['dumbbells','bench'], sets:3, reps:'8-10 reps c/pierna', pose:'squat', desc:'Apoya el pie trasero en la banca, baja recto y empuja con el talón de la pierna delantera.' },
  { id:'step_up_db', name:'Subida a banca con mancuernas', group:'piernas', equip:['dumbbells','bench'], sets:3, reps:'10 reps c/pierna', pose:'squat', desc:'Sube a la banca apoyando todo el pie y evita impulsarte excesivamente con la pierna de abajo.' },
  { id:'calf_raise_db', name:'Elevación de pantorrillas con mancuernas', group:'piernas', equip:['dumbbells'], sets:3, reps:'15 reps', pose:'extension', desc:'Eleva los talones lentamente, pausa arriba y baja hasta sentir estiramiento en pantorrillas.' },
  { id:'sumo_squat_db', name:'Sentadilla sumo con mancuerna', group:'piernas', equip:['dumbbells'], sets:3, reps:'12 reps', pose:'squat', desc:'Abre los pies y puntas ligeramente hacia fuera; baja con la mancuerna entre las piernas y sube apretando glúteos.' },

  /* Poleas y máquinas */
  { id:'cable_fly', name:'Aperturas en polea', group:'pecho', equip:['cable_machine'], sets:3, reps:'12 reps', pose:'press_horizontal', desc:'Con un paso al frente, junta las manos frente al pecho manteniendo una ligera flexión de codos.' },
  { id:'cable_reverse_fly', name:'Aperturas inversas en polea', group:'hombros', equip:['cable_machine'], sets:3, reps:'12 reps', pose:'row', desc:'Abre los brazos hacia atrás a la altura de hombros y controla el regreso para trabajar deltoides posteriores.' },
  { id:'cable_lateral_raise', name:'Elevación lateral en polea', group:'hombros', equip:['cable_machine'], sets:3, reps:'12 reps c/lado', pose:'press_overhead', desc:'Eleva el brazo hacia el lado hasta el hombro sin inclinar el torso.' },
  { id:'cable_pull_through', name:'Pull-through en polea', group:'piernas', equip:['cable_machine'], sets:3, reps:'12 reps', pose:'hinge', desc:'De espaldas a la polea, lleva la cadera atrás y extiéndela con fuerza apretando glúteos.' },
  { id:'cable_kickback', name:'Patada de glúteo en polea', group:'piernas', equip:['cable_machine'], sets:3, reps:'12 reps c/pierna', pose:'extension', desc:'Con el torso estable, empuja el talón hacia atrás sin girar la cadera.' },
  { id:'cable_hammer_curl', name:'Curl martillo en polea', group:'brazos', equip:['cable_machine'], sets:3, reps:'12 reps', pose:'curl', desc:'Usa cuerda con palmas enfrentadas y mantén los codos fijos junto al cuerpo.' },
  { id:'cable_woodchop', name:'Leñador en polea', group:'core', equip:['cable_machine'], sets:3, reps:'10 reps c/lado', pose:'core_dynamic', desc:'Rota el torso de forma controlada, moviendo el cable en diagonal y manteniendo la cadera estable.' },
  { id:'leg_press_machine', name:'Prensa de piernas', group:'piernas', equip:['leg_machine'], sets:3, reps:'10-12 reps', pose:'extension', desc:'Apoya toda la planta del pie, baja con control y empuja sin bloquear completamente las rodillas.' },
  { id:'calf_raise_machine', name:'Pantorrilla en máquina', group:'piernas', equip:['leg_machine'], sets:3, reps:'12-15 reps', pose:'extension', desc:'Sube los talones con control, pausa arriba y baja lentamente hasta el estiramiento.' },
  { id:'hip_abduction_machine', name:'Abducción de cadera en máquina', group:'piernas', equip:['leg_machine'], sets:3, reps:'12-15 reps', pose:'extension', desc:'Abre las piernas contra la resistencia sin despegar la espalda del respaldo.' },
  { id:'hip_adduction_machine', name:'Aducción de cadera en máquina', group:'piernas', equip:['leg_machine'], sets:3, reps:'12-15 reps', pose:'extension', desc:'Cierra las piernas con control y evita usar impulso al regresar.' },

  /* Kettlebell */
  { id:'kb_deadlift', name:'Peso muerto con kettlebell', group:'piernas', equip:['kettlebell'], sets:3, reps:'12 reps', pose:'hinge', desc:'Lleva la cadera atrás, toma la kettlebell entre los pies y sube con espalda neutra.' },
  { id:'kb_reverse_lunge', name:'Zancada inversa con kettlebell', group:'piernas', equip:['kettlebell'], sets:3, reps:'10 reps c/pierna', pose:'squat', desc:'Sostén la kettlebell junto al pecho, da un paso atrás y baja de forma estable.' },
  { id:'kb_press', name:'Press de hombro con kettlebell', group:'hombros', equip:['kettlebell'], sets:3, reps:'8 reps c/lado', pose:'press_overhead', desc:'Desde la posición de rack, empuja la kettlebell sobre la cabeza manteniendo el abdomen firme.' },
  { id:'kb_row', name:'Remo con kettlebell', group:'espalda', equip:['kettlebell'], sets:3, reps:'10 reps c/lado', pose:'row', desc:'Apoya una mano si lo necesitas, lleva el codo hacia la cadera y aprieta el omóplato.' },
  { id:'kb_floor_press', name:'Press en suelo con kettlebell', group:'pecho', equip:['kettlebell'], sets:3, reps:'10 reps c/lado', pose:'press_horizontal', desc:'Acostado, baja el codo con control hacia el suelo y presiona la kettlebell verticalmente.' },
  { id:'kb_halo', name:'Halo con kettlebell', group:'core', equip:['kettlebell'], sets:3, reps:'10 reps c/lado', pose:'core_dynamic', desc:'Rodea la cabeza con la kettlebell lentamente, mantén costillas abajo y el tronco estable.' },

  /* Bandas */
  { id:'band_squat', name:'Sentadilla con banda', group:'piernas', equip:['resistance_band'], sets:3, reps:'15 reps', pose:'squat', desc:'Coloca la banda sobre las rodillas o bajo los pies y baja manteniendo las rodillas hacia fuera.' },
  { id:'band_lateral_walk', name:'Caminata lateral con banda', group:'piernas', equip:['resistance_band'], sets:3, reps:'12 pasos c/lado', pose:'squat', desc:'Mantén una ligera sentadilla y da pasos laterales sin dejar que las rodillas se junten.' },
  { id:'band_shoulder_press', name:'Press de hombro con banda', group:'hombros', equip:['resistance_band'], sets:3, reps:'12 reps', pose:'press_overhead', desc:'Pisa la banda y empuja las manos sobre la cabeza sin arquear la espalda.' },
  { id:'band_lateral_raise', name:'Elevación lateral con banda', group:'hombros', equip:['resistance_band'], sets:3, reps:'15 reps', pose:'press_overhead', desc:'Pisa la banda y eleva los brazos hacia los lados con los hombros lejos de las orejas.' },
  { id:'band_curl', name:'Curl de bíceps con banda', group:'brazos', equip:['resistance_band'], sets:3, reps:'15 reps', pose:'curl', desc:'Pisa la banda, mantén los codos pegados al cuerpo y sube las manos con control.' },
  { id:'band_tricep_extension', name:'Extensión de tríceps con banda', group:'brazos', equip:['resistance_band'], sets:3, reps:'15 reps', pose:'extension', desc:'Ancla la banda arriba y extiende los codos hacia abajo sin mover los hombros.' },
  { id:'band_pull_apart', name:'Pull-apart con banda', group:'espalda', equip:['resistance_band'], sets:3, reps:'15 reps', pose:'row', desc:'Con brazos al frente, separa la banda hasta abrir el pecho y juntar los omóplatos.' },

  /* Barra de dominadas */
  { id:'chin_up', name:'Dominadas supinas', group:'espalda', equip:['pull_up_bar'], sets:3, reps:'6-8 reps', pose:'pull_vertical', desc:'Usa palmas hacia ti, lleva el pecho a la barra y baja de forma controlada.' },
  { id:'hanging_knee_raise', name:'Elevación de rodillas colgado', group:'core', equip:['pull_up_bar'], sets:3, reps:'10-12 reps', pose:'core_dynamic', desc:'Cuelga con los hombros activos y sube las rodillas al pecho sin balancearte.' },
  { id:'scapular_pull', name:'Dominada escapular', group:'espalda', equip:['pull_up_bar'], sets:3, reps:'10 reps', pose:'pull_vertical', desc:'Desde el colgado, baja y eleva el cuerpo solo moviendo los omóplatos, con los codos rectos.' },

  /* Peso corporal */
  { id:'reverse_lunge_bw', name:'Zancada inversa', group:'piernas', equip:['bodyweight'], sets:3, reps:'12 reps c/pierna', pose:'squat', desc:'Da un paso atrás, baja con control y vuelve empujando el suelo con la pierna delantera.' },
  { id:'wall_sit', name:'Sentadilla isométrica en pared', group:'piernas', equip:['bodyweight'], sets:3, reps:'30-45 seg', pose:'squat', desc:'Apoya la espalda en la pared, baja hasta una posición cómoda y mantén las rodillas alineadas.' },
  { id:'calf_raise_bw', name:'Elevación de pantorrillas', group:'piernas', equip:['bodyweight'], sets:3, reps:'20 reps', pose:'extension', desc:'Eleva y baja los talones despacio, usando una pared solo para equilibrio si hace falta.' },
  { id:'single_leg_glute_bridge', name:'Puente de glúteo a una pierna', group:'piernas', equip:['bodyweight'], sets:3, reps:'10 reps c/pierna', pose:'hinge', desc:'Mantén una pierna elevada y empuja la cadera arriba sin girarla hacia un lado.' },
  { id:'pike_pushup', name:'Flexión pike', group:'hombros', equip:['bodyweight'], sets:3, reps:'8-10 reps', pose:'press_overhead', desc:'Con la cadera alta, baja la cabeza hacia el suelo entre las manos y empuja de vuelta.' },
  { id:'diamond_pushup', name:'Flexión diamante', group:'brazos', equip:['bodyweight'], sets:3, reps:'8-12 reps', pose:'press_horizontal', desc:'Junta las manos bajo el pecho, baja con el cuerpo alineado y empuja usando pecho y tríceps.' },
  { id:'bench_tricep_dip', name:'Fondos de tríceps en banca', group:'brazos', equip:['bodyweight','bench'], sets:3, reps:'10-12 reps', pose:'extension', desc:'Manos sobre la banca, baja flexionando los codos hacia atrás y sube sin encoger los hombros.' },
  { id:'dead_bug', name:'Dead bug', group:'core', equip:['bodyweight'], sets:3, reps:'10 reps c/lado', pose:'core_dynamic', desc:'Con la espalda baja estable en el suelo, extiende brazo y pierna opuestos de forma controlada.' },
  { id:'bicycle_crunch', name:'Bicicleta abdominal', group:'core', equip:['bodyweight'], sets:3, reps:'20 reps', pose:'core_dynamic', desc:'Alterna codo y rodilla opuestos sin tirar del cuello ni perder el control del abdomen.' },
  { id:'side_plank', name:'Plancha lateral', group:'core', equip:['bodyweight'], sets:3, reps:'25-35 seg c/lado', pose:'plank', desc:'Apoya el antebrazo, eleva la cadera y mantén una línea recta de hombros a pies.' },
  { id:'leg_raise', name:'Elevación de piernas', group:'core', equip:['bodyweight'], sets:3, reps:'10-15 reps', pose:'core_dynamic', desc:'Baja las piernas solo hasta donde puedas mantener la espalda baja apoyada en el suelo.' },
  { id:'bird_dog', name:'Bird dog', group:'core', equip:['bodyweight'], sets:3, reps:'10 reps c/lado', pose:'core_dynamic', desc:'Desde cuatro apoyos, extiende brazo y pierna opuestos manteniendo la pelvis quieta.' },
  { id:'jumping_jacks', name:'Jumping jacks', group:'cardio', equip:['bodyweight'], sets:3, reps:'30-45 seg', pose:'cardio', desc:'Salta abriendo piernas y brazos de forma suave; aterriza con las rodillas ligeramente flexionadas.' },
  { id:'high_knees', name:'Rodillas altas', group:'cardio', equip:['bodyweight'], sets:3, reps:'30-45 seg', pose:'cardio', desc:'Corre en el sitio elevando las rodillas a un ritmo que puedas controlar sin perder la postura.' },
  // ---- Ampliación diciembre 2026: más variedad con mancuernas, banda, pelota y peso corporal
  { id:'db_bent_over_row', name:'Remo inclinado con dos mancuernas', group:'espalda', equip:['dumbbells'], sets:3, reps:'10 reps', pose:'row',
    desc:'De pie, inclina el tronco con la espalda recta y las rodillas algo flexionadas. Lleva ambas mancuernas hacia la cadera juntando los omóplatos y baja con control.' },
  { id:'db_pullover', name:'Pullover con mancuerna', group:'espalda', equip:['dumbbells'], sets:3, reps:'10 reps', pose:'pull_vertical',
    desc:'Acostado en una banca, el piso o sobre la pelota, sujeta una mancuerna con ambas manos sobre el pecho. Llévala por detrás de la cabeza con los codos apenas flexionados y vuelve apretando la espalda.' },
  { id:'renegade_row', name:'Remo renegado', group:'espalda', equip:['dumbbells'], sets:3, reps:'6-8 reps c/lado', pose:'row',
    desc:'En posición de plancha con las manos sobre las mancuernas y los pies separados. Rema una mancuerna hacia la cadera sin girar la pelvis, bájala y alterna.' },
  { id:'db_shrug', name:'Encogimientos con mancuernas', group:'espalda', equip:['dumbbells'], sets:3, reps:'12 reps', pose:'row',
    desc:'De pie con una mancuerna en cada mano. Sube los hombros hacia las orejas, sostén un segundo y baja despacio, sin girar los hombros.' },
  { id:'incline_db_press', name:'Press inclinado con mancuernas', group:'pecho', equip:['dumbbells'], sets:3, reps:'10 reps', pose:'press_horizontal',
    desc:'En una banca inclinada (o recostado sobre la pelota con la cadera baja), empuja las mancuernas hacia arriba y ligeramente hacia adentro. Baja hasta la altura del pecho con control.' },
  { id:'incline_db_fly', name:'Aperturas inclinadas con mancuernas', group:'pecho', equip:['dumbbells'], sets:3, reps:'10 reps', pose:'press_horizontal',
    desc:'En banca inclinada, con los codos un poco flexionados, abre los brazos en arco hasta sentir el estiramiento del pecho y vuelve a juntar las mancuernas arriba.' },
  { id:'db_svend_press', name:'Press Svend con mancuerna', group:'pecho', equip:['dumbbells'], sets:3, reps:'12 reps', pose:'press_horizontal',
    desc:'De pie, aprieta una mancuerna entre las palmas frente al pecho. Empuja hacia adelante sin dejar de apretar y regresa al pecho.' },
  { id:'ball_pushup', name:'Flexiones con pies en la pelota', group:'pecho', equip:['yoga_ball'], sets:3, reps:'8 reps', pose:'press_horizontal',
    desc:'Con las manos en el piso y los empeines sobre la pelota, mantén el cuerpo alineado. Baja el pecho hacia el piso y empuja sin dejar que la cadera se hunda.' },
  { id:'decline_pushup', name:'Flexiones declinadas', group:'pecho', equip:['bodyweight'], sets:3, reps:'8-10 reps', pose:'press_horizontal',
    desc:'Con los pies elevados en una banca, silla o escalón y las manos en el piso. Baja el pecho con el cuerpo recto y empuja hasta estirar los brazos.' },
  { id:'wide_pushup', name:'Flexiones abiertas', group:'pecho', equip:['bodyweight'], sets:3, reps:'10 reps', pose:'press_horizontal',
    desc:'Manos más separadas que los hombros. Baja con el abdomen firme hasta acercar el pecho al piso y empuja de vuelta.' },
  { id:'band_pushup', name:'Flexiones con banda', group:'pecho', equip:['resistance_band'], sets:3, reps:'8 reps', pose:'press_horizontal',
    desc:'Pasa la banda por detrás de la espalda y sujeta los extremos bajo las manos. Haz flexiones normales: la banda añade resistencia al subir.' },
  { id:'db_front_raise', name:'Elevación frontal con mancuernas', group:'hombros', equip:['dumbbells'], sets:3, reps:'10 reps', pose:'press_overhead',
    desc:'De pie, sube las mancuernas al frente con los brazos casi rectos hasta la altura de los hombros y baja despacio, sin balancear el cuerpo.' },
  { id:'db_upright_row', name:'Remo al mentón con mancuernas', group:'hombros', equip:['dumbbells'], sets:3, reps:'10 reps', pose:'row',
    desc:'De pie, sube las mancuernas pegadas al cuerpo llevando los codos hacia afuera, solo hasta la altura del pecho, y baja con control.' },
  { id:'db_push_press', name:'Push press con mancuernas', group:'hombros', equip:['dumbbells'], sets:3, reps:'8 reps', pose:'press_overhead',
    desc:'Mancuernas a la altura de los hombros. Flexiona apenas las rodillas y usa el impulso de las piernas para llevarlas arriba; baja controlando.' },
  { id:'db_face_pull', name:'Face pull con mancuernas', group:'hombros', equip:['dumbbells'], sets:3, reps:'12 reps', pose:'row',
    desc:'Inclinado hacia adelante con la espalda recta, sube las mancuernas hacia los lados de la cara abriendo los codos y juntando los omóplatos.' },
  { id:'side_lying_lateral_raise', name:'Elevación lateral acostado', group:'hombros', equip:['dumbbells'], sets:3, reps:'12 reps c/lado', pose:'press_overhead',
    desc:'Acostado de lado, con una mancuerna ligera en la mano de arriba. Eleva el brazo hasta apuntar al techo y baja lentamente.' },
  { id:'band_external_rotation', name:'Rotación externa con banda', group:'hombros', equip:['resistance_band'], sets:3, reps:'12 reps c/lado', pose:'row',
    desc:'Codo pegado al costado y doblado a 90°, sujeta la banda anclada a un lado. Gira el antebrazo hacia afuera sin separar el codo y vuelve despacio.' },
  { id:'concentration_curl', name:'Curl concentrado', group:'brazos', equip:['dumbbells'], sets:3, reps:'10 reps c/lado', pose:'curl',
    desc:'Sentado, apoya el codo en la parte interna del muslo. Sube la mancuerna hacia el hombro sin mover el brazo y baja hasta estirar.' },
  { id:'incline_db_curl', name:'Curl inclinado con mancuernas', group:'brazos', equip:['dumbbells'], sets:3, reps:'10 reps', pose:'curl',
    desc:'Recostado en una banca inclinada con los brazos colgando. Sube las mancuernas sin adelantar los codos y baja hasta estirar por completo.' },
  { id:'zottman_curl', name:'Curl Zottman', group:'brazos', equip:['dumbbells'], sets:3, reps:'10 reps', pose:'curl',
    desc:'Sube las mancuernas con las palmas hacia arriba; arriba gira las palmas hacia abajo y baja despacio en esa posición.' },
  { id:'db_reverse_curl', name:'Curl invertido con mancuernas', group:'brazos', equip:['dumbbells'], sets:3, reps:'10 reps', pose:'curl',
    desc:'Con las palmas hacia abajo, sube las mancuernas doblando los codos sin moverlos del costado y baja con control.' },
  { id:'cross_body_hammer_curl', name:'Curl martillo cruzado', group:'brazos', equip:['dumbbells'], sets:3, reps:'10 reps c/lado', pose:'curl',
    desc:'Con agarre neutro, sube una mancuerna cruzando hacia el hombro contrario. Baja y alterna.' },
  { id:'db_skull_crusher', name:'Rompecráneos con mancuernas', group:'brazos', equip:['dumbbells'], sets:3, reps:'10 reps', pose:'extension',
    desc:'Acostado, brazos estirados sobre el pecho. Dobla solo los codos para bajar las mancuernas junto a la cabeza y estira de nuevo.' },
  { id:'close_grip_db_press', name:'Press cerrado con mancuernas', group:'brazos', equip:['dumbbells'], sets:3, reps:'10 reps', pose:'press_horizontal',
    desc:'Acostado, mancuernas juntas sobre el pecho con las palmas enfrentadas. Baja con los codos pegados al cuerpo y empuja usando los tríceps.' },
  { id:'db_front_squat', name:'Sentadilla frontal con mancuernas', group:'piernas', equip:['dumbbells'], sets:3, reps:'10 reps', pose:'squat',
    desc:'Apoya las mancuernas sobre los hombros con los codos al frente. Baja manteniendo el pecho erguido y sube empujando con todo el pie.' },
  { id:'db_hip_thrust', name:'Hip thrust con mancuerna', group:'piernas', equip:['dumbbells'], sets:3, reps:'12 reps', pose:'hinge',
    desc:'Espalda alta apoyada en una banca, sofá o la pelota y una mancuerna sobre la cadera. Sube la cadera apretando los glúteos hasta alinear el tronco y baja con control.' },
  { id:'db_split_squat', name:'Sentadilla dividida con mancuernas', group:'piernas', equip:['dumbbells'], sets:3, reps:'8 reps c/lado', pose:'squat',
    desc:'Un pie adelante y otro atrás, mancuernas a los costados. Baja la rodilla de atrás hacia el piso con el tronco erguido y sube. Completa un lado y cambia.' },
  { id:'side_lunge', name:'Zancada lateral', group:'piernas', equip:['bodyweight', 'dumbbells'], sets:3, reps:'8 reps c/lado', pose:'squat',
    desc:'Da un paso amplio hacia un lado y baja la cadera hacia atrás sobre esa pierna, con la otra estirada. Empuja para volver al centro y alterna.' },
  { id:'band_glute_bridge', name:'Puente de glúteo con banda', group:'piernas', equip:['resistance_band'], sets:3, reps:'15 reps', pose:'hinge',
    desc:'Con la banda sobre las rodillas, boca arriba y pies apoyados. Sube la cadera empujando las rodillas hacia afuera contra la banda y baja despacio.' },
  { id:'band_clamshell', name:'Almeja con banda', group:'piernas', equip:['resistance_band'], sets:3, reps:'15 reps c/lado', pose:'hinge',
    desc:'Acostado de lado con las rodillas dobladas y la banda sobre ellas. Abre la rodilla de arriba sin separar los pies ni girar la cadera, y cierra con control.' },
  { id:'russian_twist', name:'Giro ruso', group:'core', equip:['bodyweight', 'dumbbells'], sets:3, reps:'10 reps c/lado', pose:'core_dynamic',
    desc:'Sentado con el tronco inclinado hacia atrás y los pies apoyados o elevados. Gira el torso de lado a lado llevando las manos (o una mancuerna) junto a la cadera.' },
  { id:'db_side_bend', name:'Flexión lateral con mancuerna', group:'core', equip:['dumbbells'], sets:3, reps:'12 reps c/lado', pose:'core_dynamic',
    desc:'De pie con una mancuerna en una mano. Inclina el tronco hacia ese lado sin girarlo y vuelve usando el costado contrario. Cambia de lado.' },
  { id:'v_ups', name:'V-ups', group:'core', equip:['bodyweight'], sets:3, reps:'8-10 reps', pose:'core_dynamic',
    desc:'Acostado boca arriba con brazos y piernas estirados. Sube a la vez tronco y piernas para tocar los pies y baja despacio.' },
  { id:'hollow_hold', name:'Hollow hold', group:'core', equip:['bodyweight'], sets:3, reps:'20-30 seg', pose:'plank',
    desc:'Boca arriba, despega hombros y piernas del piso con la zona lumbar pegada al suelo. Sostén la posición con el abdomen firme.' },
  { id:'band_pallof_press', name:'Pallof press con banda', group:'core', equip:['resistance_band'], sets:3, reps:'10 reps c/lado', pose:'core_dynamic',
    desc:'De lado al anclaje de la banda, sujétala frente al pecho. Empuja los brazos al frente sin dejar que el tronco gire y vuelve.' },
  { id:'ball_knee_tuck', name:'Rodillas al pecho en pelota', group:'core', equip:['yoga_ball'], sets:3, reps:'10 reps', pose:'plank',
    desc:'En plancha con las manos en el piso y las espinillas sobre la pelota. Lleva las rodillas al pecho rodando la pelota y vuelve a estirar.' },
  { id:'reverse_crunch', name:'Crunch invertido', group:'core', equip:['bodyweight'], sets:3, reps:'12 reps', pose:'core_dynamic',
    desc:'Boca arriba con las rodillas dobladas. Lleva las rodillas al pecho despegando la cadera del piso y baja despacio sin balancearte.' },
  { id:'jump_squat', name:'Sentadilla con salto', group:'cardio', equip:['bodyweight'], sets:3, reps:'30 seg', pose:'cardio',
    desc:'Baja a una sentadilla y salta explosivamente. Aterriza suave con las rodillas flexionadas y encadena la siguiente.' },
];

/* ---------- Estiramientos sugeridos según grupo trabajado ---------- */
const STRETCHES = {
  piernas: 'Estira cuádriceps de pie (30s c/pierna) y isquiotibiales sentado con pierna extendida (30s c/lado).',
  pecho: 'Estira el pecho apoyando el antebrazo en un marco de puerta, gira el torso suavemente (30s c/lado).',
  espalda: 'Estiramiento de gato-camello y jalón de brazos cruzados frente al pecho (30s c/lado).',
  hombros: 'Cruza un brazo frente al pecho sujetándolo con el otro brazo (30s c/lado).',
  brazos: 'Extiende el brazo y jala los dedos hacia atrás para estirar antebrazo, tríceps por encima de la cabeza (20s c/lado).',
  core: 'Postura de niño o cobra suave para descomprimir la zona lumbar (30-40s).',
  cardio: 'Camina 1-2 min a paso lento para bajar el ritmo cardiaco antes de estirar.',
};
const STRETCH_IMAGE_SLUGS = {
  piernas:'standing-quad-stretch', pecho:'doorway-chest-stretch', espalda:'cat-cow',
  hombros:'cross-body-shoulder-stretch', brazos:'overhead-tricep-extension', core:'cobra-stretch', cardio:'walking'
};
function stretchImageUrl(group){
  const slug = STRETCH_IMAGE_SLUGS[group];
  return slug ? `/img/repdb/${slug}-${group==='brazos' ? 'start' : 'main'}.webp` : '';
}

/* ---------- Peso por ejercicio: unidad, conversión, sugerencia ---------- */
const KG_PER_LB = 0.45359237;
function kgToLb(kg){ return kg / KG_PER_LB; }
function lbToKg(lb){ return lb * KG_PER_LB; }
function getWeightUnit(){ return loadSettings().weightUnit === 'lb' ? 'lb' : 'kg'; }
// Redondea bonito para mostrar: kg al 0.5 más cercano, lb al entero más cercano.
function formatWeight(kg, unit){
  if(kg == null) return null;
  unit = unit || getWeightUnit();
  if(unit === 'lb'){
    return `${Math.round(kgToLb(kg))} lb`;
  }
  return `${(Math.round(kg*2)/2).toFixed(1).replace(/\.0$/,'')} kg`;
}
// Incremento del stepper de peso, en la unidad activa, convertido a kg (para que el stepper
// suba en pasos "redondos" — 2.5kg si estás en kg, 5lb si estás en lb — sin arrastre por conversión.
function weightStepKg(unit){
  unit = unit || getWeightUnit();
  return unit === 'lb' ? lbToKg(5) : 2.5;
}

// Equipo que implica carga externa real (no bodyweight, no banda, no cardio).
const WEIGHT_EQUIPMENT = ['barbell_rack','dumbbells','kettlebell','cable_machine','leg_machine'];
function exerciseHasWeight(ex){
  return ex.equip.some(eq => WEIGHT_EQUIPMENT.includes(eq));
}
// Peso inicial conservador por tipo de equipo, para la primera vez que se hace un ejercicio.
const STARTING_WEIGHT_KG = {
  barbell_rack: 20,   // barra olímpica vacía
  dumbbells: 5,       // por mano
  kettlebell: 8,
  cable_machine: 10,
  leg_machine: 15,
};
const WEIGHT_INCREMENT_KG = 2.5;
const FEEDBACK_OPTIONS = [
  { id: 'facil',  icon: '😊', label: 'Fácil' },
  { id: 'normal', icon: '👍', label: 'Bien' },
  { id: 'duro',   icon: '😓', label: 'Muy duro' },
];

function startingWeightKgFor(ex, bodyWeightKg){
  const primaryEquip = WEIGHT_EQUIPMENT.find(eq => ex.equip.includes(eq));
  let base = STARTING_WEIGHT_KG[primaryEquip] || 10;
  if(ex.group === 'piernas' && primaryEquip !== 'cable_machine' && primaryEquip !== 'leg_machine' && bodyWeightKg){
    const scaled = Math.round((bodyWeightKg * 0.3) / 2.5) * 2.5;
    base = Math.max(base, scaled);
  }
  return base;
}
// Busca la sesión más reciente con peso registrado para este ejercicio y decide el peso de hoy.
function suggestWeightFor(exId, ex, history, bodyWeightKg){
  for(const s of history){
    const w = s.exerciseWeights && s.exerciseWeights[exId];
    if(typeof w === 'number'){
      const doneSets = (s.exerciseSetsCompleted && s.exerciseSetsCompleted[exId]) || 0;
      const plannedSets = (s.exercisePlannedSets && s.exercisePlannedSets[exId]) || 0;
      const completed = plannedSets > 0 && doneSets >= plannedSets;
      const feedback = s.exerciseFeedback && s.exerciseFeedback[exId];
      let suggested = w;
      if(completed && feedback === 'facil') suggested = w + WEIGHT_INCREMENT_KG;
      return { lastKg: w, suggestedKg: suggested, isFirstTime: false };
    }
  }
  return { lastKg: null, suggestedKg: startingWeightKgFor(ex, bodyWeightKg), isFirstTime: true };
}

/* ================= STORAGE (localStorage, offline) ================= */
const LS_SETTINGS = 'rutina-gym:settings';
const LS_HISTORY  = 'rutina-gym:history';
const LS_HEALTH   = 'rutina-gym:health';
const LS_ACTIVE_WORKOUT = 'rutina-gym:active-workout';
// Cardio aparte en curso (al principio o al final). Abrir Atajos puede recargar la PWA en iOS,
// así que el cardio y, si es al principio, la rutina que espera, se guardan aquí.
const LS_ACTIVE_CARDIO = 'rutina-gym:active-cardio';
// Rutina que se cerró sola por inactividad y espera que el usuario decida guardarla o borrarla.
const LS_IDLE_CLOSED = 'rutina-gym:idle-closed-workout';
const IDLE_PAUSE_MS = 20 * 60 * 1000; // 20 min sin actividad → se pausa el tiempo
const IDLE_CLOSE_MS = 45 * 60 * 1000; // 45 min sin actividad → se cierra la rutina

function loadSettings(){
  try{
    const raw = localStorage.getItem(LS_SETTINGS);
    return raw ? JSON.parse(raw) : { equipment: ['bodyweight','dumbbells'] };
  }catch(e){ return { equipment: ['bodyweight','dumbbells'] }; }
}
function saveSettings(s){
  try{ localStorage.setItem(LS_SETTINGS, JSON.stringify(s)); }catch(e){}
}
function loadHistory(){
  try{
    const raw = localStorage.getItem(LS_HISTORY);
    return raw ? JSON.parse(raw) : [];
  }catch(e){ return []; }
}
function saveHistorySession(session){
  const h = loadHistory();
  h.unshift(session); // más reciente primero
  try{ localStorage.setItem(LS_HISTORY, JSON.stringify(h.slice(0,200))); }catch(e){}
}

// La nube es un respaldo, nunca la fuente de verdad durante una rutina. Guardamos un borrador
// local después de cada check para poder volver exactamente al punto actual si Safari/PWA se
// recarga, pierde foco o Google interrumpe una renovación de token.
function saveActiveWorkout(){
  if(state.screen !== 'workout' || !state.routine.length) return;
  const draft = workoutDraftData();
  state._activitySavedAt = Date.now();
  try{ localStorage.setItem(LS_ACTIVE_WORKOUT, JSON.stringify(draft)); }catch(e){}
}
function workoutDraftData(){
  return {
    savedAt: new Date().toISOString(),
    routine: state.routine,
    equipment: state.equipment,
    muscleGroups: state.muscleGroups,
    intensityResult: state.intensityResult,
    feeling: state.feeling,
    painZones: state.painZones,
    workSeconds: state.workSeconds,
    completedExerciseIds: state.completedExerciseIds,
    exerciseLog: state.exerciseLog,
    restSecondsTotal: state.restSecondsTotal,
    startedAt: state.startedAt,
    lastActivityAt: state.lastActivityAt,
    idlePausedAt: state.idlePausedAt,
    cardioRecord: state.cardioRecord,
  };
}
function clearActiveWorkout(){
  try{ localStorage.removeItem(LS_ACTIVE_WORKOUT); }catch(e){}
}
function restoreActiveWorkout(){
  try{
    const raw = localStorage.getItem(LS_ACTIVE_WORKOUT);
    if(!raw) return false;
    const draft = JSON.parse(raw);
    if(!applyWorkoutDraft(draft)) return false;
    state.screen = 'workout';
    state.tab = 'rutina';
    state.workoutRecovered = true;
    startWorkoutClock();
    // Al volver a abrir la app el tiempo pudo seguir corriendo con la app cerrada o en segundo plano.
    checkInactivity();
    return true;
  }catch(e){ return false; }
}
// Carga los datos de un borrador en el estado (sin cambiar de pantalla ni arrancar relojes).
function applyWorkoutDraft(draft){
    if(!draft || !Array.isArray(draft.routine) || draft.routine.length === 0) return false;
    state.routine = draft.routine;
    state.equipment = Array.isArray(draft.equipment) ? draft.equipment : state.equipment;
    state.muscleGroups = Array.isArray(draft.muscleGroups) ? draft.muscleGroups : state.muscleGroups;
    state.intensityResult = draft.intensityResult || null;
    if(draft.feeling) state.feeling = draft.feeling;
    if(Array.isArray(draft.painZones)) state.painZones = draft.painZones;
    state.workSeconds = draft.workSeconds || WORK;
    state.completedExerciseIds = Array.isArray(draft.completedExerciseIds) ? draft.completedExerciseIds : [];
    state.exerciseLog = Array.isArray(draft.exerciseLog) ? draft.exerciseLog : [];
    state.restSecondsTotal = draft.restSecondsTotal || 0;
    state.startedAt = draft.startedAt || Date.now();
    // Borradores viejos no traen lastActivityAt: savedAt se escribe en cada acción, sirve igual.
    state.lastActivityAt = draft.lastActivityAt || Date.parse(draft.savedAt) || Date.now();
    state.idlePausedAt = draft.idlePausedAt || null;
    state.cardioRecord = draft.cardioRecord || null;
    state.plan = buildPlan(state.routine, state.workoutStyle);
    return true;
}

/* ---------- Inactividad durante una rutina ----------
   iOS congela los timers de una PWA en segundo plano o con la pantalla bloqueada, así que no
   confiamos en un setTimeout de 20/45 min: guardamos la hora de la última actividad real
   (toques, teclas, scroll, acciones de la rutina) y la comparamos contra el reloj cada segundo
   y cada vez que la app vuelve a primer plano o se reabre. Volver a la app NO cuenta como
   actividad por sí solo; si no, abrirla tras 50 min reiniciaría el contador. */
function loadIdleClosedWorkout(){
  try{ const raw = localStorage.getItem(LS_IDLE_CLOSED); return raw ? JSON.parse(raw) : null; }
  catch(e){ return null; }
}
function checkInactivity(now){
  if(state.screen !== 'workout' || !state.lastActivityAt) return false;
  now = now || Date.now();
  const idle = now - state.lastActivityAt;
  if(idle >= IDLE_CLOSE_MS){ closeWorkoutForInactivity(now); return true; }
  if(idle >= IDLE_PAUSE_MS && !state.idlePausedAt){
    // La pausa arranca en la última actividad: esos 20 min sin hacer nada no cuentan como entrenamiento.
    state.idlePausedAt = state.lastActivityAt;
    clearTimer();
    state.restSecondsLeft = 0;
    saveActiveWorkout();
    return true;
  }
  return false;
}
// Llamado por los listeners globales (toque, tecla, scroll).
function markActivity(){
  if(state.screen !== 'workout') return;
  if(checkInactivity()){ render(); return; } // primero se evalúa el rato que estuvo inactiva
  if(state.idlePausedAt) return;             // en pausa solo se reanuda con una acción explícita
  state.lastActivityAt = Date.now();
  // persistir con moderación: el scroll dispara muchos eventos
  if(Date.now() - (state._activitySavedAt || 0) > 30000) saveActiveWorkout();
}
// Acciones de la rutina (marcar ejercicio, descanso, reanudar) cuentan como actividad y reanudan.
function touchWorkoutActivity(){
  const now = Date.now();
  if(state.idlePausedAt){
    if(state.startedAt) state.startedAt += now - state.idlePausedAt; // descuenta el tiempo en pausa
    state.idlePausedAt = null;
  }
  state.lastActivityAt = now;
}
function resumeFromIdle(){
  if(state.screen !== 'workout') return;
  touchWorkoutActivity();
  saveActiveWorkout();
  render();
}
function closeWorkoutForInactivity(now){
  const endAt = state.idlePausedAt || state.lastActivityAt || now;
  const pending = {
    closedAt: new Date(now).toISOString(),
    endAt,
    routine: state.routine,
    equipment: state.equipment,
    muscleGroups: state.muscleGroups,
    intensityResult: state.intensityResult,
    feeling: state.feeling,
    painZones: state.painZones,
    workSeconds: state.workSeconds,
    completedExerciseIds: state.completedExerciseIds,
    exerciseLog: state.exerciseLog,
    restSecondsTotal: state.restSecondsTotal,
    startedAt: state.startedAt,
    lastActivityAt: state.lastActivityAt,
  };
  try{ localStorage.setItem(LS_IDLE_CLOSED, JSON.stringify(pending)); }catch(e){}
  clearTimer();
  clearWorkoutClock();
  clearActiveWorkout();
  initState();
  state.tab = 'rutina';
  state.step = 0;
  state.completedExerciseIds = [];
  state.exerciseLog = [];
  state.restSecondsLeft = 0;
  state.expandedExerciseId = null;
  state.confirmEndEarly = false;
  state.workoutRecovered = false;
  state.idlePausedAt = null;
  state.lastActivityAt = null;
  state.idleClosed = pending;
}
// "Guardar": se registra en el historial como terminada en el momento de la última actividad.
function saveIdleClosedWorkout(){
  const pending = state.idleClosed || loadIdleClosedWorkout();
  try{ localStorage.removeItem(LS_IDLE_CLOSED); }catch(e){}
  state.idleClosed = null;
  if(!pending || !applyWorkoutDraft(pending) || !state.completedExerciseIds.length){ render(); return; }
  state.idlePausedAt = null;
  state.tab = 'rutina';
  state.screen = 'workout'; // finishWorkout() lleva a la pantalla de resumen
  finishWorkout({ endAt: pending.endAt });
}
function discardIdleClosedWorkout(){
  try{ localStorage.removeItem(LS_IDLE_CLOSED); }catch(e){}
  state.idleClosed = null;
  initState();
  render();
}
// Identificador estable de una sesión, aunque sea vieja y no tenga completedAt.
function sessionKey(s){
  return (s.completedAt || s.date || '') + '|' + (s.exerciseIds||[]).join(',');
}
// Borra una sesión local y, si la nube está conectada, vuelve a subir el historial
// ya sin ella (el respaldo es el historial completo; no hay borrado por entrada).
function deleteHistorySession(key){
  const h = loadHistory().filter(s => sessionKey(s) !== key);
  try{ localStorage.setItem(LS_HISTORY, JSON.stringify(h)); }catch(e){}
  state.confirmDeleteKey = null;
  state.dashboardStatus = 'idle'; state.dashboard = null; // el historial cambió, recalcular al volver a entrar
  if(typeof CloudSync !== 'undefined' && CloudSync.connected){
    state.syncStatus = 'syncing'; render();
    CloudSync.connect(async ()=>{
      try{
        const payload = { settings: loadSettings(), history: h, savedAt: new Date().toISOString() };
        await CloudSync.upload(payload);
        state.syncStatus = 'ok';
      }catch(e){ console.error('No se pudo borrar la sesión en la nube', e); state.syncStatus = 'error'; }
      render();
    }, ()=>{ state.syncStatus = 'error'; render(); });
  } else {
    render();
  }
}
function requestDeleteSession(key){
  state.confirmDeleteKey = key;
  render();
}
function cancelDeleteSession(){
  state.confirmDeleteKey = null;
  render();
}
function loadHealth(){
  try{
    const raw = localStorage.getItem(LS_HEALTH);
    return raw ? GymHealth.stored(JSON.parse(raw)) : null;
  }catch(e){ return null; }
}
function saveHealth(h){
  try{ localStorage.setItem(LS_HEALTH, JSON.stringify(h)); }catch(e){}
}

/* ---------- Calorías estimadas: fórmula MET estándar ----------
   kcal/min = MET x 3.5 x peso(kg) / 200 (fórmula estándar de gasto energético)
   Valores MET aproximados del Compendium of Physical Activities, por categoría:
   ------------------------------------------------------------- */
const MET_FUERZA = 5.0;  // entrenamiento de fuerza con pesas/máquina/banda, esfuerzo moderado-vigoroso
const MET_CARDIO = 7.0;  // cardio moderado-vigoroso (elíptica, burpees)
const MET_CORE   = 3.8;  // core / abdominales, esfuerzo moderado
const MET_REST   = 1.3;  // de pie, descanso ligero entre estaciones

function metForGroup(group){
  if(group === 'cardio') return MET_CARDIO;
  if(group === 'core') return MET_CORE;
  return MET_FUERZA;
}
function computeCalories(exerciseLog, restSeconds, weightKg){
  if(!weightKg || weightKg <= 0) return null;
  let cal = 0;
  (exerciseLog||[]).forEach(e=>{
    const minutes = e.seconds / 60;
    cal += metForGroup(e.group) * 3.5 * weightKg / 200 * minutes;
  });
  cal += MET_REST * 3.5 * weightKg / 200 * ((restSeconds||0) / 60);
  return Math.round(cal);
}

/* ---------- Helpers de historial: grupos musculares, timestamps, recuperación ---------- */
const RECOVERY_HOURS = 24; // debajo de esto, avisamos que el grupo quizás no se ha recuperado

function sessionGroups(session){
  if(session.groups) return session.groups;
  // sesiones viejas sin campo "groups": lo derivamos de los ejercicios (mejor esfuerzo)
  if(!session.exerciseIds) return [];
  const set = new Set();
  session.exerciseIds.forEach(id=>{
    const ex = EXERCISES.find(e=>e.id===id);
    if(ex) set.add(ex.group);
  });
  return [...set];
}
function sessionTimestamp(session){
  if(session.completedAt) return new Date(session.completedAt).getTime();
  if(session.date) return new Date(session.date + 'T12:00:00').getTime(); // sesiones viejas: solo fecha, sin hora
  return null;
}
function hoursSinceGroupTrained(group, history){
  let best = null;
  for(const s of history){
    if(sessionGroups(s).includes(group)){
      const ts = sessionTimestamp(s);
      if(ts != null && (best === null || ts > best)) best = ts;
    }
  }
  return best === null ? null : (Date.now() - best) / 3600000;
}
function formatHoursAgo(h){
  if(h == null) return null;
  if(h < 1) return 'hace <1h';
  if(h < 48) return `hace ${Math.round(h)}h`;
  return `hace ${Math.round(h/24)}d`;
}
function mergeHistories(localHist, cloudHist){
  const map = new Map();
  (cloudHist||[]).forEach(s=> map.set(sessionKey(s), s));
  (localHist||[]).forEach(s=> map.set(sessionKey(s), s)); // local gana en empate
  return [...map.values()].sort((a,b)=> (sessionTimestamp(b)||0) - (sessionTimestamp(a)||0));
}
// Total de sesiones, sesiones de los últimos 7 días, y racha de días consecutivos hasta hoy.
// Compartida entre Historial (histórico local) y Dashboard (histórico local+nube).
function computeHistoryStats(history){
  const totalSessions = history.length;
  const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate()-7);
  const thisWeek = history.filter(h => new Date(h.date) >= weekAgo).length;

  let streak = 0;
  const daysSet = new Set(history.map(h=>h.date));
  let cursor = new Date();
  while(true){
    const key = cursor.toISOString().slice(0,10);
    if(daysSet.has(key)){ streak++; cursor.setDate(cursor.getDate()-1); }
    else break;
  }
  return { totalSessions, thisWeek, streak };
}
// Para cada grupo muscular, cuántas sesiones lo trabajaron en los últimos `days` días.
function computeGroupWindowCounts(history, days){
  const cutoff = Date.now() - days*24*3600000;
  const counts = {};
  MUSCLE_GROUPS.forEach(m=>{
    counts[m.id] = history.filter(s=>{
      const ts = sessionTimestamp(s);
      return ts != null && ts >= cutoff && sessionGroups(s).includes(m.id);
    }).length;
  });
  return counts;
}
function analyzeForRecommendation(history){
  if(!history || history.length < 4) return null; // no hay suficiente histórico todavía
  const stats = MUSCLE_GROUPS.map(m=>{
    const h = hoursSinceGroupTrained(m.id, history);
    return { id: m.id, label: m.label, daysSince: h == null ? Infinity : h / 24 };
  });
  stats.sort((a,b)=> b.daysSince - a.daysSince);
  let picks = stats.filter(s => s.daysSince >= 2).slice(0, 3);
  if(picks.length < 2) picks = stats.slice(0, 2);
  const finiteDays = picks.map(p=>p.daysSince).filter(d=>isFinite(d));
  const allNever = finiteDays.length === 0;
  let detail;
  if(allNever){
    detail = 'nunca los has trabajado en tu historial';
  } else {
    const minDays = Math.floor(Math.min(...finiteDays));
    detail = minDays <= 0 ? 'llevas menos de 1 día sin trabajarlos' : `llevas ${minDays} día${minDays===1?'':'s'} sin trabajarlos`;
  }
  return { groups: picks.map(p=>p.id), labels: picks.map(p=>p.label), detail };
}

/* ================= GENERADOR DE RUTINA (evita repetir) ================= */
// Cuántas sesiones atrás se hizo un ejercicio (0 = la última). Infinity = nunca.
function sessionsSinceUsed(exId, history){
  const i = history.findIndex(s => s.exerciseIds && s.exerciseIds.includes(exId));
  return i < 0 ? Infinity : i;
}
const RECENT_SESSIONS_TO_AVOID = 3; // no repetir lo de las últimas 3 sesiones si hay alternativas

function generateRoutine(equipment, muscleGroups, opts){
  opts = opts || {};
  const excludeIds = opts.excludeIds || [];
  const setsAdjust = opts.setsAdjust || 0;
  // más reciente primero, aunque el respaldo restaurado venga en otro orden
  const history = loadHistory().slice().sort((a,b)=> (sessionTimestamp(b)||0) - (sessionTimestamp(a)||0));

  const picked = [];
  const pickedIds = new Set();
  const skippedGroups = []; // grupos elegidos pero sin ningún ejercicio seguro (todo excluido por dolor)
  const order = ['piernas','pecho','espalda','hombros','brazos','core','cardio'];
  let groupsToUse = order.filter(g => muscleGroups.includes(g));
  if(opts.maxStations) groupsToUse = groupsToUse.slice(0, opts.maxStations);

  // copia superficial + series/peso ajustados: el usuario puede editar la rutina de hoy sin tocar EXERCISES
  function makeEntry(raw){
    const ex = { ...raw };
    if(setsAdjust) ex.sets = Math.min(6, Math.max(1, (ex.sets||1) + setsAdjust));
    if(exerciseHasWeight(ex)){
      const bodyWeightKg = loadSettings().weightKg || null;
      const sugg = suggestWeightFor(ex.id, ex, history, bodyWeightKg);
      ex.weightKg = sugg.suggestedKg;
      ex.lastWeightKg = sugg.lastKg;
      ex.isFirstTimeWeight = sugg.isFirstTime;
    } else {
      ex.weightKg = null;
    }
    return ex;
  }

  // Elige al azar entre el 40 % de candidatos que lleva más tiempo sin aparecer (mínimo 2).
  // Así lo nuevo o lo olvidado sale primero, y "Regenerar" todavía ofrece alternativas.
  // `pool` ya viene ordenado de más antiguo (o nunca usado) a más reciente.
  function pickRandomFromPool(pool){
    const available = pool.filter(c => !pickedIds.has(c.id));
    if(available.length === 0) return null;
    const topCandidates = available.slice(0, Math.max(2, Math.ceil(available.length * 0.4)));
    return topCandidates[Math.floor(Math.random() * topCandidates.length)];
  }

  // Un pool ordenado por grupo, calculado una sola vez: se reutiliza tanto para la primera
  // elección de cada grupo como para las rondas de relleno que completan el mínimo.
  const groupPools = {};
  groupsToUse.forEach(group=>{
    const allCandidates = EXERCISES.filter(ex =>
      ex.group === group && ex.equip.some(eq => equipment.includes(eq))
    );
    if(allCandidates.length === 0) return; // no hay equipo para ese grupo hoy

    const candidates = allCandidates.filter(ex => !excludeIds.includes(ex.id));
    if(candidates.length === 0){ skippedGroups.push(group); return; } // todo lo disponible está excluido por dolor

    // evita lo hecho en las últimas sesiones; si eso deja menos de 2 opciones, mira menos atrás
    let pool = candidates;
    for(let back = RECENT_SESSIONS_TO_AVOID; back >= 1; back--){
      const fresh = candidates.filter(c => sessionsSinceUsed(c.id, history) >= back);
      if(fresh.length >= 2 || (back === 1 && fresh.length >= 1)){ pool = fresh; break; }
    }

    // prioriza lo que lleva más sesiones sin usarse (nunca usado primero); los empates se mezclan
    const since = new Map(pool.map(c => [c.id, sessionsSinceUsed(c.id, history)]));
    pool = pool.map(c => ({ c, r: Math.random() }))
      .sort((a,b)=> (since.get(b.c.id) - since.get(a.c.id)) || (a.r - b.r))
      .map(x => x.c);

    groupPools[group] = pool;
  });

  // Primera pasada: un ejercicio por grupo disponible.
  Object.keys(groupPools).forEach(group=>{
    const choice = pickRandomFromPool(groupPools[group]);
    if(!choice) return;
    pickedIds.add(choice.id);
    picked.push(makeEntry(choice));
  });

  // Relleno: si el mínimo de ejercicios del nivel de intensidad de hoy pide más de uno por
  // grupo, reparte el cupo faltante entre los MISMOS grupos seleccionados (nunca grupos nuevos),
  // en rondas — grupo 1, grupo 2, ..., grupo 1 de nuevo — sin repetir ningún id ya elegido. Si un
  // grupo se queda sin variedad, se salta esa vuelta y el cupo sigue con los demás.
  const groupsWithPool = Object.keys(groupPools);
  let needed = Math.max(0, (opts.minExercises || 0) - picked.length);
  while(needed > 0 && groupsWithPool.length > 0){
    let addedThisLap = false;
    for(const group of groupsWithPool){
      if(needed === 0) break;
      const choice = pickRandomFromPool(groupPools[group]);
      if(!choice) continue; // este grupo ya no tiene más variedad disponible, se salta
      pickedIds.add(choice.id);
      picked.push(makeEntry(choice));
      needed--;
      addedThisLap = true;
    }
    if(!addedThisLap) break; // ningún grupo pudo aportar más — todos agotados, no forzar
  }

  return { routine: picked, skippedGroups, shortfall: needed };
}

// Arma la lista real de estaciones a recorrer (una por cada serie de cada ejercicio),
// según el estilo elegido: 'circuito' rota entre ejercicios por ronda, 'porEjercicio'
// completa todas las series de un ejercicio antes de pasar al siguiente.
function buildPlan(routine, style){
  const plan = [];
  if(style === 'porEjercicio'){
    routine.forEach(ex=>{
      const totalSets = ex.sets || 1;
      for(let s=1; s<=totalSets; s++) plan.push({ exercise: ex, setNumber: s, totalSets });
    });
  } else {
    const maxSets = routine.reduce((m,ex)=> Math.max(m, ex.sets || 1), 1);
    for(let round=1; round<=maxSets; round++){
      routine.forEach(ex=>{
        const totalSets = ex.sets || 1;
        if(round <= totalSets) plan.push({ exercise: ex, setNumber: round, totalSets });
      });
    }
  }
  return plan;
}

/* ================= ESTADO DE LA APP ================= */
let state = {
  tab: 'rutina',            // 'rutina' | 'historial' | 'nube'
  screen: 'checkin',        // checkin -> equip -> muscles -> overview -> workout -> done
  feeling: 'normal',        // 'cansado' | 'normal' | 'energico'
  painZones: [],            // ids de PAIN_ZONES marcados (excluye 'ninguno' de la lógica real)
  intensityOverride: null,  // 'suave' | 'normal' | 'desafiante' | null — forzado manual en check-in
  intensityResult: null,    // { level, note, workSeconds, maxStations, setsAdjust, excludeIds }
  equipment: [],
  muscleGroups: [],
  routine: [],
  skippedGroups: [],        // grupos seleccionados que se omitieron por no tener alternativa sin dolor
  workoutStyle: 'circuito', // 'circuito' | 'porEjercicio' — se carga desde settings al iniciar
  plan: [],                 // estaciones reales a recorrer (una por cada serie), armadas al empezar
  completedExerciseIds: [], // ejercicios marcados como completados en la lista de rutina
  restSecondsLeft: 0,       // temporizador de descanso opcional, nunca avanza la rutina
  expandedExerciseId: null, // ejercicio cuyas imágenes se están viendo en grande
  workoutRecovered: false,  // muestra que se restauró un borrador local tras una recarga
  step: 0,
  secondsLeft: WORK,
  workSeconds: WORK,        // segundos de trabajo de la sesión (viene del check-in de intensidad)
  maxStations: null,        // límite de estaciones si la intensidad está reducida
  minExercises: 5,          // mínimo de ejercicios distintos según el nivel de intensidad del día
  routineShortfall: 0,      // >0 si no hubo suficiente variedad para llegar a minExercises
  intensityNote: '',
  cloudRecommendation: null,  // { groups, labels, detail } basado en historial completo en la nube
  cloudRecStatus: 'idle',     // idle | loading | ready | unavailable
  startedAt: null,
  segmentStartedAt: null,   // timestamp del inicio de la estación/descanso actual (para tiempo real)
  exerciseLog: [],          // [{ id, group, seconds }] segundos reales trabajados por ejercicio
  restSecondsTotal: 0,      // segundos reales de descanso acumulados
  weightSaveStatus: 'idle', // idle | ok | error
  confirmDeleteKey: null,   // sessionKey() de la sesión de historial pendiente de confirmar borrado
  confirmEndEarly: false,   // true mientras se muestra el aviso de "¿terminar antes de tiempo?"
  dashboardStatus: 'idle',  // idle | loading | ready
  dashboardWindow: '30',    // '7' | '30' | '90' — ventana de análisis del dashboard
  dashboard: null,          // { source, updatedAt, stats, windowCounts, daysSince, neglected }
  lastSession: null,
  healthLogStatus: 'idle',  // idle | ok
  feedbackSaveStatus: 'idle', // idle | ok — feedback de "¿cómo se sintió?" por ejercicio en el done screen
  health: null,             // { sleepHours, restingHR, syncedAt }
  healthSyncMessage: '',    // explicación del último retorno de Apple Health
  timerId: null,
  workoutClockId: null,
  syncStatus: 'idle',       // idle | syncing | ok | error
  cloudConnectError: '',    // motivo legible si falla conectar el token
  cloudRestored: false,     // se exige antes de generar una rutina nueva
  cloudGateStatus: 'idle',  // idle | syncing | error
  confirmSyncUpload: false,
  lastActivityAt: null,     // última interacción real durante la rutina (para detectar inactividad)
  idlePausedAt: null,       // si la rutina está pausada por inactividad, desde cuándo
  idleClosed: null,         // rutina cerrada por inactividad pendiente de guardar o borrar
  cardioPlan: { when: null, type: 'indoor_run', mode: 'watch' }, // when: null | 'inicio' | 'final'
  cardioRun: null,          // { phase, startedAt, endedAt, minutesInput, sessionKey } mientras se hace el cardio
  cardioRecord: null,       // cardio ya hecho al principio, se guarda con la sesión al terminar
  cardioError: '',
  cardioClockId: null,
};

/* ---------- Nube propia (worker de Cloudflare): inicializar ---------- */
if(typeof CloudSync !== 'undefined'){
  CloudSync.init(()=>{
    cloudLog('app.js: CloudSync listo — connected =', CloudSync.connected);
  });
}
// Conecta pegando el token personal del worker (se valida contra el servidor antes de guardarlo).
async function connectCloud(){
  const input = document.getElementById('cloudTokenInput');
  const token = input ? input.value : '';
  state.syncStatus = 'syncing'; state.cloudConnectError = ''; render();
  try{
    await CloudSync.setToken(token);
    state.syncStatus = 'ok';
    pullHealthFromCloud();
  }catch(e){
    cloudLog('connectCloud(): falló', e);
    state.syncStatus = 'error';
    state.cloudConnectError = e && e.message ? e.message : 'No se pudo conectar';
  }
  render();
}
function disconnectCloud(){
  CloudSync.disconnect();
  state.syncStatus = 'idle';
  render();
}
function syncNow(){
  if(!state.confirmSyncUpload){ state.confirmSyncUpload = true; render(); return; }
  state.confirmSyncUpload = false;
  state.syncStatus = 'syncing'; render();
  CloudSync.connect(async ()=>{
    try{
      const payload = { settings: loadSettings(), history: loadHistory(), savedAt: new Date().toISOString() };
      await CloudSync.upload(payload);
      state.syncStatus = 'ok';
    }catch(e){ console.error(e); state.syncStatus = 'error'; }
    render();
  }, ()=>{ state.syncStatus = 'error'; render(); });
}
function cancelSyncUpload(){ state.confirmSyncUpload=false; render(); }
function restoreFromCloud(){
  state.syncStatus = 'syncing'; render();
  CloudSync.connect(async ()=>{
    try{
      const data = await CloudSync.download();
      if(data){
        // Nunca reemplazar a ciegas: mezclar evita perder sesiones locales no subidas.
        if(data.settings) saveSettings({ ...data.settings, ...loadSettings() });
        if(data.history) localStorage.setItem(LS_HISTORY, JSON.stringify(mergeHistories(loadHistory(), data.history)));
        initState();
        restoreActiveWorkout(); // una restauración manual nunca debe borrar una rutina en curso
        state.dashboardStatus = 'idle'; state.dashboard = null; // el historial cambió, recalcular al volver a entrar
      }
      state.cloudRestored = true;
      state.syncStatus = 'ok';
    }catch(e){ console.error(e); state.syncStatus = 'error'; }
    render();
  }, ()=>{ state.syncStatus = 'error'; render(); });
}
function restoreCloudBeforeRoutine(onReady){
  if(state.cloudRestored){ onReady(); return; }
  state.cloudGateStatus = 'syncing'; render();
  CloudSync.connect(async ()=>{
    try{
      const data = await CloudSync.download();
      if(data){
        if(data.settings) saveSettings({ ...data.settings, ...loadSettings() });
        if(data.history) localStorage.setItem(LS_HISTORY, JSON.stringify(mergeHistories(loadHistory(), data.history)));
      }
      state.cloudRestored = true;
      state.cloudGateStatus = 'idle';
      onReady();
    }catch(e){ console.error(e); state.cloudGateStatus = 'error'; render(); }
  }, ()=>{ state.cloudGateStatus = 'error'; render(); });
}
function autoSyncIfConnected(){
  if(typeof CloudSync === 'undefined'){
    cloudLog('autoSyncIfConnected(): CloudSync no está disponible');
    state.syncStatus = 'error';
    return;
  }
  cloudLog('autoSyncIfConnected(): subiendo automáticamente la rutina finalizada');
  // Pasa por connect() para renovar el token si hace falta (p.ej. tras recargar la página) —
  // llamar a upload() directo fallaba en silencio cada vez que el token no estaba fresco en memoria.
  state.syncStatus = 'syncing';
  CloudSync.connect(()=>{
    const payload = { settings: loadSettings(), history: loadHistory(), savedAt: new Date().toISOString() };
    CloudSync.upload(payload)
      .then(()=>{ cloudLog('autoSyncIfConnected(): upload OK'); state.syncStatus = 'ok'; render(); })
      .catch(e=>{ cloudLog('autoSyncIfConnected(): upload FALLÓ', e); console.error('auto-sync falló', e); state.syncStatus = 'error'; render(); });
  }, (resp)=>{
    // La renovación silenciosa del token falló (frecuente en iOS Safari si Google no
    // pudo confirmar la sesión sin mostrar un popup) — no se guardó, avisamos en vez
    // de quedarnos callados; el usuario puede reconectar desde el tab Nube.
    cloudLog('autoSyncIfConnected(): la reconexión falló, no se subió nada. Detalle:', resp);
    state.syncStatus = 'error';
    render();
  });
}
function fetchCloudRecommendation(){
  if(typeof CloudSync === 'undefined' || !CloudSync.connected) return;
  if(state.cloudRecStatus === 'loading' || state.cloudRecStatus === 'ready') return; // ya en curso o ya lista
  state.cloudRecStatus = 'loading';
  CloudSync.connect(async ()=>{
    try{
      const data = await CloudSync.download();
      const cloudHist = (data && data.history) || [];
      const merged = mergeHistories(loadHistory(), cloudHist);
      const rec = analyzeForRecommendation(merged);
      state.cloudRecommendation = rec;
      state.cloudRecStatus = rec ? 'ready' : 'unavailable';
      if(rec) state.muscleGroups = [...rec.groups]; // pre-selección real, no solo sugerencia
    }catch(e){
      console.error('No se pudo traer historial de la nube para la recomendación', e);
      state.cloudRecStatus = 'unavailable';
    }
    render();
  }, ()=>{ state.cloudRecStatus = 'unavailable'; render(); });
}
function useRecommendation(){
  if(!state.cloudRecommendation) return;
  state.muscleGroups = [...state.cloudRecommendation.groups];
  render();
}

// Lecturas de Salud que no son del worker: la última que tiene el teléfono (sirve sin nube).
function localHealthReadings(){
  // Se lee crudo: loadHealth() borra el sueño pasadas 24 h, pero para el historial sigue valiendo.
  let h = null;
  try{ h = JSON.parse(localStorage.getItem(LS_HEALTH) || 'null'); }catch(e){}
  if(!h || !h.syncedAt) return [];
  if(h.sleepMethod !== 'intervals-v2') h = { ...h, sleepHours: null };
  // Ya viene calculada: la volvemos a pasar como lectura "parseada" con el mismo formato.
  return [{ receivedAt: h.syncedAt, data: { __parsed: true, sleepHours: h.sleepHours, restingHR: h.restingHR } }];
}
function parseHealthReading(data, t){
  if(data && data.__parsed) return { sleepHours: data.sleepHours ?? null, restingHR: data.restingHR ?? null };
  return GymHealth.parse(data, t);
}
function exerciseNameById(id){ const e = EXERCISES.find(x=>x.id===id); return e ? e.name : null; }
function exerciseGroupById(id){ const e = EXERCISES.find(x=>x.id===id); return e ? e.group : null; }
function buildDashboard(history, source, readings){
  const all = (readings||[]).concat(localHealthReadings());
  const byWindow = {};
  ['7','30','90'].forEach(w=>{
    byWindow[w] = GymDashboard.analyze(history, {
      days: Number(w), readings: all, parse: parseHealthReading,
      nameOf: exerciseNameById, groupOf: exerciseGroupById, groupIds: MUSCLE_GROUPS.map(m=>m.id),
    });
  });
  return {
    source,
    updatedAt: new Date().toISOString(),
    healthReadings: (readings||[]).length,
    stats: computeHistoryStats(history),
    byWindow,
    daysSince: Object.fromEntries(MUSCLE_GROUPS.map(m=>{
      const h = hoursSinceGroupTrained(m.id, history);
      return [m.id, h == null ? null : Math.floor(h/24)];
    })),
    neglected: analyzeForRecommendation(history),
  };
}
function fetchDashboardData(){
  if(state.dashboardStatus === 'loading' || state.dashboardStatus === 'ready') return; // ya en curso o ya lista
  state.dashboardStatus = 'loading';
  const localOnly = ()=>{
    state.dashboard = buildDashboard(loadHistory(), 'local', []);
    state.dashboardStatus = 'ready';
    render();
  };
  if(typeof CloudSync !== 'undefined' && CloudSync.connected){
    CloudSync.connect(async ()=>{
      try{
        const [data, readings] = await Promise.all([
          CloudSync.download(),
          CloudSync.healthHistory(365).catch(e=>{ console.error('Sin historial de Salud para el dashboard', e); return []; }),
        ]);
        const cloudHist = (data && data.history) || [];
        const merged = mergeHistories(loadHistory(), cloudHist);
        state.dashboard = buildDashboard(merged, 'local+cloud', readings);
        state.dashboardStatus = 'ready';
        render();
      }catch(e){
        console.error('No se pudo traer historial de la nube para el dashboard', e);
        localOnly();
      }
    }, localOnly);
  } else {
    localOnly();
  }
}
function setDashboardWindow(w){
  state.dashboardWindow = w;
  render();
}

function initState(){
  const settings = loadSettings();
  state.equipment = settings.equipment.length ? settings.equipment : ['bodyweight'];
  state.muscleGroups = MUSCLE_GROUPS.map(m=>m.id); // por defecto todo marcado; el check-in lo pre-ajusta si hay nube
  state.screen = 'checkin';
  state.health = loadHealth();
  state.workoutStyle = settings.workoutStyle === 'porEjercicio' ? 'porEjercicio' : 'circuito';
  state.feeling = 'normal';
  state.painZones = [];
  state.intensityOverride = null;
  state.intensityResult = null;
  const savedCardio = settings.cardio || {};
  state.cardioPlan = {
    when: null, // se pregunta en cada rutina
    type: GymCardio.type(savedCardio.type) ? savedCardio.type : 'indoor_run',
    mode: savedCardio.mode === 'manual' ? 'manual' : 'watch',
  };
}
initState();
state.idleClosed = loadIdleClosedWorkout();
restoreActiveWorkout() || restoreActiveCardio();

/* ---------- Puente con Apple Health vía Apple Shortcuts ---------- */
const HEALTH_SYNC_SHORTCUT = 'Rutina Gym - Leer Salud v2';
const HEALTH_LOG_SHORTCUT  = 'Rutina Gym - Registrar Entrenamiento';

function appBaseUrl(){
  return location.origin + location.pathname;
}
function timeAgo(iso){
  if(!iso) return '';
  const mins = Math.round((Date.now() - new Date(iso).getTime())/60000);
  if(mins < 1) return 'justo ahora';
  if(mins < 60) return `hace ${mins} min`;
  const hrs = Math.round(mins/60);
  if(hrs < 24) return `hace ${hrs} h`;
  return `hace ${Math.round(hrs/24)} d`;
}
function openHealthSyncShortcut(){
  const successUrl = encodeURIComponent(appBaseUrl() + '?xcb=health_success');
  const cancelUrl  = encodeURIComponent(appBaseUrl() + '?xcb=health_cancel');
  const errorUrl   = encodeURIComponent(appBaseUrl() + '?xcb=health_error');
  const url = `shortcuts://x-callback-url/run-shortcut?name=${encodeURIComponent(HEALTH_SYNC_SHORTCUT)}`
    + `&input=text&text=${encodeURIComponent(healthShortcutInput())}`
    + `&x-success=${successUrl}&x-cancel=${cancelUrl}&x-error=${errorUrl}`;
  window.location.href = url;
}
// Entrada del atajo de lectura: si la nube está conectada, le dice a dónde enviar los datos
// (POST /api/health) para que lleguen aunque el regreso a la app falle. Vacío si no hay nube.
function healthShortcutInput(){
  if(typeof CloudSync === 'undefined' || !CloudSync.connected) return '';
  const token = CloudSync._token();
  if(!token) return '';
  return JSON.stringify({ schemaVersion: 1, endpoint: location.origin + '/api/health', token });
}
// Copia de respaldo en el servidor de lo que devolvió el atajo por callback.
function pushHealthToCloud(raw){
  if(typeof CloudSync === 'undefined' || !CloudSync.connected || !raw) return;
  CloudSync.uploadHealth(raw).catch(e=> console.error('No se pudo guardar Salud en la nube', e));
}
// Trae la última lectura de Salud del servidor (la que el atajo envió directo) y la usa si es
// más reciente que la local. Su antigüedad se mide desde que llegó al servidor, no desde ahora.
let healthPullInFlight = false;
function pullHealthFromCloud(){
  if(typeof CloudSync === 'undefined' || !CloudSync.connected || healthPullInFlight) return;
  healthPullInFlight = true;
  CloudSync.latestHealth().then(latest=>{
    if(!latest || !latest.data || !latest.receivedAt) return;
    const receivedMs = Date.parse(latest.receivedAt);
    const local = loadHealth();
    const localMs = local ? Date.parse(local.syncedAt) : NaN;
    if(Number.isFinite(localMs) && localMs >= receivedMs) return;
    const health = GymHealth.parse(latest.data);
    health.syncedAt = latest.receivedAt;
    saveHealth(health);
    state.health = health;
    state.healthSyncMessage = '';
    render();
  }).catch(e=> console.error('No se pudo leer Salud de la nube', e))
    .finally(()=>{ healthPullInFlight = false; });
}
function parseShortcutResult(raw){
  if(!raw) return null;
  let value = raw;
  for(let i=0; i<4; i++){
    // x-callback-url can encode the result more than once (especially when
    // the shortcut returns a Text action containing a Dictionary).
    if(typeof value === 'string' && /%[0-9a-f]{2}/i.test(value)){
      try{
        const decoded = decodeURIComponent(value);
        if(decoded !== value) { value = decoded; continue; }
      }catch(e){}
    }
    try{
      const parsed = JSON.parse(value);
      if(typeof parsed === 'string'){ value = parsed; continue; }
      return parsed;
    }catch(e){ break; }
  }
  return null;
}
// sessionId: sessionKey() de la sesión que se está registrando (para poder encontrarla
// exacta al volver, no solo asumir "la más reciente"). returnTab: 'done' | 'historial'.
function buildHealthLogUrl(payload, sessionId, returnTab){
  const text = encodeURIComponent(JSON.stringify(payload));
  const sidPart = sessionId ? `&sid=${encodeURIComponent(sessionId)}` : '';
  const fromPart = returnTab ? `&from=${encodeURIComponent(returnTab)}` : '';
  const successUrl = encodeURIComponent(appBaseUrl() + `?xcb=log_success${sidPart}${fromPart}`);
  const cancelUrl  = encodeURIComponent(appBaseUrl() + `?xcb=log_cancel${sidPart}${fromPart}`);
  const url = `shortcuts://x-callback-url/run-shortcut?name=${encodeURIComponent(HEALTH_LOG_SHORTCUT)}`
    + `&input=text&text=${text}&x-success=${successUrl}&x-cancel=${cancelUrl}`;
  console.log('[Apple Health] JSON enviado:', JSON.stringify(payload));
  console.log('[Apple Health] URL completa:', url);
  return url;
}
// session (opcional): registra esa sesión específica en vez de la última (usado desde Historial).
// returnTab (opcional): a qué pantalla volver al regresar de Shortcuts ('done' por defecto).
function openHealthLogShortcut(session, returnTab){
  const s = session || state.lastSession;
  if(!s) return;
  const restingHR = state.health ? state.health.restingHR : null;
  // El atajo debe recibir una cantidad de energía, no una fracción ni una unidad
  // implícita. Apple Health muestra la energía activa en kcal; conservar la unidad
  // en el contrato evita que una edición del atajo interprete 55 como 0,055 kcal.
  const activeEnergyKcal = Number.isFinite(Number(s.calories))
    ? Math.max(0, Math.round(Number(s.calories)))
    : 0;
  const payload = {
    schemaVersion: 2,
    durationMinutes: s.durationMinutes,
    esCardio: s.esCardio,
    fecha: s.date,
    baselineCalories: activeEnergyKcal,
    activeEnergyKcal,
    energyUnit: 'kcal',
    restingHR: restingHR || 0,
  };
  // Solo el cardio manual se envía (como entrenamiento aparte); el del Watch ya está en Salud.
  const cardio = GymCardio.healthPayload(s.cardio);
  if(cardio) Object.assign(payload, cardio);
  window.location.href = buildHealthLogUrl(payload, sessionKey(s), returnTab || 'done');
}
// Busca una sesión del historial por su sessionKey() y abre el Shortcut de registro para ella.
function registerHistorySessionToHealth(key){
  const session = loadHistory().find(s => sessionKey(s) === key);
  if(!session) return;
  openHealthLogShortcut(session, 'historial');
}
// Consolida las 3 señales del check-in (cómo te sientes, dolor por zona, Apple Health)
// en UN nivel de intensidad para toda la sesión. "Suave" gana si hay conflicto entre
// señales (lectura conservadora): basta una sola señal negativa para bajar el nivel,
// pero "Desafiante" necesita que TODAS las señales sean positivas.
// Mínimo de ejercicios distintos en la rutina según el nivel de intensidad del día. "Suave"
// va debajo de "Normal" a propósito: coincide con el maxStations=4 que ya limita ese nivel como
// techo, así que el mínimo no le pelea a ese tope — la sesión se siente ligera en general, no
// solo con menos series por ejercicio.
function minExercisesForLevel(level){
  return level === 'suave' ? 4 : level === 'desafiante' ? 6 : 5;
}
function computeIntensityLevel(feeling, painZones, health){
  health = GymHealth.stored(health);
  const realPainZones = (painZones||[]).filter(z => z !== 'ninguno');
  const lowSleep = !!(health && typeof health.sleepHours === 'number' && health.sleepHours < 6);
  // "bien dormido" es permisivo si no hay dato: la falta de info de salud no debe bloquear "Desafiante"
  const goodSleep = !health || typeof health.sleepHours !== 'number' || health.sleepHours >= 7;
  const highHR = !!(health && typeof health.restingHR === 'number' && health.restingHR > 75);
  const tired = feeling === 'cansado';
  const energetic = feeling === 'energico';
  const manyPain = realPainZones.length >= 2;
  const noPain = realPainZones.length === 0;

  let level;
  if(tired || lowSleep || highHR || manyPain) level = 'suave';
  else if(energetic && goodSleep && noPain) level = 'desafiante';
  else level = 'normal';

  const excludeIds = new Set();
  realPainZones.forEach(zone=>{
    (PAIN_EXERCISE_EXCLUSIONS[zone]||[]).forEach(id=>excludeIds.add(id));
  });

  const setsAdjust = level === 'suave' ? -1 : level === 'desafiante' ? 1 : 0;
  const workSeconds = level === 'suave' ? Math.max(25, WORK - 10) : WORK;
  const maxStations = level === 'suave' ? 4 : null;
  const minExercises = minExercisesForLevel(level);

  const hasGoodSleepData = !!(health && typeof health.sleepHours === 'number' && health.sleepHours >= 7);
  const reasons = [];
  if(tired) reasons.push('te sientes cansado');
  if(lowSleep) reasons.push(`dormiste ${health.sleepHours.toFixed(1)}h`);
  if(highHR) reasons.push(`tu FC en reposo (${health.restingHR} bpm) está algo alta`);
  if(manyPain) reasons.push(`dolor en ${realPainZones.length} zonas`);
  if(level === 'desafiante'){
    reasons.push('te sientes con energía');
    if(hasGoodSleepData) reasons.push('dormiste bien'); // solo lo afirmamos si de verdad tenemos el dato
  }

  const levelLabel = { suave:'Suave', normal:'Normal', desafiante:'Desafiante' }[level];
  let note = `Hoy: rutina ${levelLabel}`;
  if(reasons.length) note += ` — ajustada por ${reasons.join(', ')}`;
  note += '.';
  if(realPainZones.length){
    const zoneLabels = realPainZones.map(z => ((PAIN_ZONES.find(p=>p.id===z)||{}).label || z).toLowerCase());
    note += ` Evitamos ejercicios de ${zoneLabels.join(', ')}.`;
  }
  if(level === 'desafiante') note += ' Si puedes, sube un poco el peso.';

  return { level, note, workSeconds, maxStations, setsAdjust, minExercises, excludeIds: [...excludeIds] };
}
function handleShortcutCallback(){
  const params = new URLSearchParams(location.search);
  const xcb = params.get('xcb');
  if(!xcb) return;
  if(xcb === 'health_success'){
    // Accept both query and fragment callbacks; Shortcuts has used both forms
    // across iOS versions, and URLSearchParams decodes only one layer.
    const hashParams = new URLSearchParams((location.hash || '').replace(/^#/, ''));
    const raw = params.get('result') || params.get('output') || params.get('text')
      || hashParams.get('result') || hashParams.get('output') || hashParams.get('text');
    const data = parseShortcutResult(raw);
    if(data){
      try{
        const health = GymHealth.parse(data);
        saveHealth(health);
        state.health = health;
        state.healthSyncMessage = '';
        pushHealthToCloud(data);
      }catch(e){
        console.error('No se pudo leer el resultado del Shortcut', e);
        state.healthSyncMessage = 'Atajos devolvió un resultado que la app no pudo leer. Abre el atajo y ejecútalo una vez para revisar sus permisos de Salud.';
      }
    } else {
      state.healthSyncMessage = 'Atajos terminó sin devolver datos. Abre «Rutina Gym - Leer Salud v2» y ejecútalo una vez para conceder el acceso a Salud.';
    }
  } else if(xcb === 'health_cancel'){
    state.healthSyncMessage = 'La sincronización se canceló antes de terminar.';
  } else if(xcb === 'health_error'){
    const detail = params.get('errorMessage');
    state.healthSyncMessage = detail
      ? `Apple Health no pudo sincronizar: ${detail}`
      : 'Apple Health no pudo sincronizar. Abre el atajo una vez y confirma sus permisos de Salud.';
  } else if(xcb === 'log_success'){
    const sid = params.get('sid');
    const from = params.get('from') || 'done';
    restoreSessionAfterHealthLog(sid, from);
    const raw = params.get('result');
    if(raw && state.lastSession){
      const adjusted = adjustedCaloriesFromLog(parseShortcutResult(raw), state.lastSession.calories);
      if(adjusted != null) state.lastSession.calories = adjusted;
      else console.error('Calorías ajustadas por FC ilegibles o fuera de rango; se conserva la estimación', raw);
    }
    if(state.lastSession){
      updateHistorySession(sessionKey(state.lastSession), s=>{
        if(state.lastSession.calories != null) s.calories = state.lastSession.calories;
        s.healthLogged = true;
        if(s.cardio && s.cardio.mode === 'manual') s.cardio.sentToHealth = true;
      });
      if(state.lastSession.cardio && state.lastSession.cardio.mode === 'manual') state.lastSession.cardio.sentToHealth = true;
      autoSyncIfConnected();
    }
    state.healthLogStatus = 'ok';
  } else if(xcb === 'log_cancel'){
    // El Shortcut se canceló o falló antes de terminar (no llegó a "Log Workout").
    // Tus datos ya estaban guardados en el historial ANTES de abrir Shortcuts —
    // solo restauramos la pantalla para que se vea, en vez de dejarte en el check-in
    // como si la rutina se hubiera perdido.
    const sid = params.get('sid');
    const from = params.get('from') || 'done';
    restoreSessionAfterHealthLog(sid, from);
    state.healthLogStatus = 'error';
  }
  history.replaceState(null, '', appBaseUrl());
}
// Recupera la sesión que se estaba registrando (por sid si lo tenemos; si no, la más
// reciente y solo si es de hace poco) y deja la pantalla en el lugar correcto para verla:
// 'done' vuelve a la pantalla de fin de rutina, 'historial' se queda en el tab Historial.
// Valida las calorías que devuelve el atajo de registro. Un valor fuera de 0,5x–3x de la
// estimación de la app casi siempre es un error de unidad (0,055 por kcal÷1000, ~4,2x por kJ),
// no un ajuste por FC: se descarta en vez de recortarlo, para no guardar un número inventado.
function adjustedCaloriesFromLog(data, baseline){
  if(!data || typeof data !== 'object') return null;
  const cal = typeof data.calorias === 'number' ? data.calorias : parseFloat(data.calorias);
  if(!Number.isFinite(cal) || cal <= 0) return null;
  if(!(baseline > 0)) return Math.round(cal);
  if(cal < baseline * 0.5 || cal > baseline * 3) return null;
  return Math.round(cal);
}
function restoreSessionAfterHealthLog(sid, from){
  const h = loadHistory();
  let session = null;
  if(sid) session = h.find(s => sessionKey(s) === sid) || null;
  if(!session && h.length && h[0].completedAt){
    const ageMin = (Date.now() - new Date(h[0].completedAt).getTime()) / 60000;
    if(ageMin < 120) session = h[0]; // solo si es reciente, evita saltar al "done" de algo viejo
  }
  if(!session) return;
  state.lastSession = session;
  if(from === 'historial'){
    state.tab = 'historial';
  } else {
    state.screen = 'done';
    state.tab = 'rutina';
  }
}
// Aplica `mutate` a la sesión del historial identificada por su sessionKey() y la re-guarda.
function updateHistorySession(key, mutate){
  const h = loadHistory();
  const idx = h.findIndex(s => sessionKey(s) === key);
  if(idx >= 0){
    mutate(h[idx]);
    try{ localStorage.setItem(LS_HISTORY, JSON.stringify(h)); }catch(e){}
  }
}
// Guarda cómo se sintió un ejercicio (para afinar la sugerencia de peso la próxima vez).
// Opcional: si no se toca, la próxima sugerencia simplemente mantiene el mismo peso.
function saveExerciseFeedback(exerciseId, value){
  if(!state.lastSession) return;
  if(!state.lastSession.exerciseFeedback) state.lastSession.exerciseFeedback = {};
  state.lastSession.exerciseFeedback[exerciseId] = value;
  const h = loadHistory();
  if(h.length && h[0].completedAt === state.lastSession.completedAt){
    if(!h[0].exerciseFeedback) h[0].exerciseFeedback = {};
    h[0].exerciseFeedback[exerciseId] = value;
    try{ localStorage.setItem(LS_HISTORY, JSON.stringify(h)); }catch(e){}
  }
  state.feedbackSaveStatus = 'ok';
  autoSyncIfConnected();
  render();
}

function clearTimer(){ if(state.timerId){ clearInterval(state.timerId); state.timerId=null; } }
function clearWorkoutClock(){ if(state.workoutClockId){ clearInterval(state.workoutClockId); state.workoutClockId=null; } }
function startWorkoutClock(){
  clearWorkoutClock();
  state.workoutClockId = setInterval(()=>{
    if(state.screen !== 'workout') return;
    checkInactivity();
    render();
  }, 1000);
}
function workoutElapsed(){
  if(!state.startedAt) return 0;
  const end = state.idlePausedAt || Date.now(); // en pausa por inactividad el reloj se congela
  return Math.max(0, Math.floor((end-state.startedAt)/1000));
}

// Beep corto al terminar cada segmento (trabajo o descanso), usando WebAudio para no depender
// de un archivo de audio (mantiene la app 100% offline).
let _beepCtx = null;
function primeBeepAudio(){
  try{
    if(!_beepCtx) _beepCtx = new (window.AudioContext || window.webkitAudioContext)();
    if(_beepCtx.state === 'suspended') _beepCtx.resume();
  }catch(e){}
}
function playBeep(){
  try{
    if(!_beepCtx) _beepCtx = new (window.AudioContext || window.webkitAudioContext)();
    if(_beepCtx.state === 'suspended') _beepCtx.resume();
    const osc = _beepCtx.createOscillator();
    const gain = _beepCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.2, _beepCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, _beepCtx.currentTime + 0.3);
    osc.connect(gain).connect(_beepCtx.destination);
    osc.start();
    osc.stop(_beepCtx.currentTime + 0.3);
  }catch(e){}
}

function fmt(s){
  const m = Math.floor(s/60);
  const ss = (s%60).toString().padStart(2,'0');
  return `${m}:${ss}`;
}

/* ---------- Navegación entre pasos ---------- */
function selectFeeling(id){
  state.feeling = id;
  render();
}
function togglePainZone(id){
  if(id === 'ninguno'){
    state.painZones = state.painZones.includes('ninguno') ? [] : ['ninguno'];
  } else {
    state.painZones = state.painZones.filter(z => z !== 'ninguno');
    const i = state.painZones.indexOf(id);
    if(i>=0) state.painZones.splice(i,1); else state.painZones.push(id);
  }
  render();
}
function setIntensityOverride(level){
  state.intensityOverride = state.intensityOverride === level ? null : level;
  render();
}
function confirmCheckin(){
  const computed = computeIntensityLevel(state.feeling, state.painZones, state.health);
  let result = computed;
  if(state.intensityOverride && state.intensityOverride !== computed.level){
    // el usuario forzó un nivel distinto al calculado: las exclusiones por dolor
    // se mantienen siempre (son un tema de seguridad, no de energía subjetiva)
    const lvl = state.intensityOverride;
    const setsAdjust = lvl === 'suave' ? -1 : lvl === 'desafiante' ? 1 : 0;
    const workSeconds = lvl === 'suave' ? Math.max(25, WORK - 10) : WORK;
    const maxStations = lvl === 'suave' ? 4 : null;
    const minExercises = minExercisesForLevel(lvl);
    const levelLabel = { suave:'Suave', normal:'Normal', desafiante:'Desafiante' }[lvl];
    let note = `Hoy: rutina ${levelLabel} (ajustado manualmente).`;
    if(computed.excludeIds.length){
      const realPainZones = state.painZones.filter(z => z !== 'ninguno');
      const zoneLabels = realPainZones.map(z => ((PAIN_ZONES.find(p=>p.id===z)||{}).label || z).toLowerCase());
      note += ` Evitamos ejercicios de ${zoneLabels.join(', ')}.`;
    }
    result = { level: lvl, note, workSeconds, maxStations, setsAdjust, minExercises, excludeIds: computed.excludeIds };
  }
  state.intensityResult = result;
  state.screen = 'equip';
  fetchCloudRecommendation();
  render();
}
function backToCheckin(){ state.screen = 'checkin'; render(); }
function toggleEquip(id){
  const i = state.equipment.indexOf(id);
  if(i>=0) state.equipment.splice(i,1); else state.equipment.push(id);
  render();
}
function selectCompleteGym(){ state.equipment = [...COMPLETE_GYM_EQUIPMENT]; render(); }
function confirmEquip(){
  saveSettings({ ...loadSettings(), equipment: state.equipment });
  state.screen = 'muscles';
  render();
}
function toggleMuscle(id){
  const i = state.muscleGroups.indexOf(id);
  if(i>=0) state.muscleGroups.splice(i,1); else state.muscleGroups.push(id);
  render();
}
function confirmMuscles(){
  if(state.muscleGroups.length === 0){ return; }
  if(typeof CloudSync === 'undefined'){ state.cloudGateStatus='error'; render(); return; }
  restoreCloudBeforeRoutine(generateSelectedRoutine);
}
function generateSelectedRoutine(){
  const intensity = state.intensityResult || { workSeconds: WORK, maxStations: null, setsAdjust: 0, excludeIds: [], minExercises: 5, note: '' };
  state.workSeconds = intensity.workSeconds;
  state.maxStations = intensity.maxStations;
  state.minExercises = intensity.minExercises;
  state.intensityNote = intensity.note;
  const result = generateRoutine(state.equipment, state.muscleGroups, {
    maxStations: state.maxStations, excludeIds: intensity.excludeIds, setsAdjust: intensity.setsAdjust,
    minExercises: state.minExercises,
  });
  state.routine = result.routine;
  state.skippedGroups = result.skippedGroups;
  state.routineShortfall = result.shortfall;
  state.screen = 'overview';
  render();
}
function regenerate(){
  const intensity = state.intensityResult || { maxStations: state.maxStations, setsAdjust: 0, excludeIds: [], minExercises: state.minExercises || 5 };
  const result = generateRoutine(state.equipment, state.muscleGroups, {
    maxStations: state.maxStations, excludeIds: intensity.excludeIds, setsAdjust: intensity.setsAdjust,
    minExercises: intensity.minExercises,
  });
  state.routine = result.routine;
  state.skippedGroups = result.skippedGroups;
  state.routineShortfall = result.shortfall;
  render();
}
function adjustSets(i, delta){
  const ex = state.routine[i];
  if(!ex) return;
  ex.sets = Math.min(6, Math.max(1, (ex.sets||1) + delta));
  refreshWorkoutAfterEdit();
  render();
}
function adjustWeight(i, sign){
  const ex = state.routine[i];
  if(!ex || ex.weightKg == null) return;
  ex.weightKg = Math.max(0, ex.weightKg + sign*weightStepKg());
  refreshWorkoutAfterEdit();
  render();
}
function displayReps(ex){ return ex.repsOverride || ex.reps; }
function adjustReps(i, delta){
  const ex = state.routine[i];
  if(!ex || /seg|min/.test(ex.reps)) return;
  const match = displayReps(ex).match(/^(\d+)(?:-(\d+))?(.*)$/);
  if(!match) return;
  const low = Math.max(1, Number(match[1]) + delta);
  const high = match[2] ? Math.max(low, Number(match[2]) + delta) : null;
  ex.repsOverride = `${low}${high ? '-' + high : ''}${match[3]}`;
  refreshWorkoutAfterEdit();
  render();
}
function rebuildExerciseLog(){
  state.exerciseLog = state.completedExerciseIds.flatMap(id=>{
    const ex = state.routine.find(item=>item.id === id);
    return ex ? Array.from({length:ex.sets||1}, ()=>({ id:ex.id, group:ex.group, seconds:state.workSeconds })) : [];
  });
}
function refreshWorkoutAfterEdit(){
  if(state.screen !== 'workout') return;
  state.plan = buildPlan(state.routine, state.workoutStyle);
  rebuildExerciseLog();
  saveActiveWorkout();
}
function swapExercise(i){
  const current = state.routine[i];
  if(!current) return;
  const excluded = (state.intensityResult && state.intensityResult.excludeIds) || [];
  const inRoutine = new Set(state.routine.map(ex=>ex.id));
  const choices = EXERCISES.filter(ex=>ex.group===current.group && !excluded.includes(ex.id) && !inRoutine.has(ex.id) && ex.equip.some(eq=>state.equipment.includes(eq)));
  if(!choices.length) return;
  const raw = choices[Math.floor(Math.random()*choices.length)];
  const next = { ...raw, sets:current.sets, repsOverride:current.repsOverride };
  if(exerciseHasWeight(next)){
    const suggestion = suggestWeightFor(next.id, next, loadHistory(), loadSettings().weightKg || null);
    next.weightKg = suggestion.suggestedKg; next.lastWeightKg = suggestion.lastKg; next.isFirstTimeWeight = suggestion.isFirstTime;
  } else next.weightKg = null;
  const wasDone = state.completedExerciseIds.includes(current.id);
  state.routine[i] = next;
  if(wasDone) state.completedExerciseIds = state.completedExerciseIds.filter(id=>id!==current.id);
  refreshWorkoutAfterEdit();
  render();
}
// Ajuste "en vivo" durante el entrenamiento — muta el mismo objeto que ya usan las
// estaciones restantes de este ejercicio en state.plan, así que se propaga solo.
function adjustCurrentWeight(sign){
  const entry = state.plan[state.step];
  if(!entry || entry.exercise.weightKg == null) return;
  entry.exercise.weightKg = Math.max(0, entry.exercise.weightKg + sign*weightStepKg());
  render();
}
function setWorkoutStyle(style){
  state.workoutStyle = style;
  saveSettings({ ...loadSettings(), workoutStyle: style });
  render();
}
function backToEquip(){ state.screen='equip'; render(); }
function backToMuscles(){ state.screen='muscles'; render(); }

function startWorkout(){
  if(state.routine.length === 0) return;
  state.plan = buildPlan(state.routine, state.workoutStyle);
  if(state.plan.length === 0) return;
  state.screen = 'workout';
  state.completedExerciseIds = [];
  state.restSecondsLeft = 0;
  state.expandedExerciseId = null;
  state.workoutRecovered = false;
  state.startedAt = Date.now();
  state.lastActivityAt = Date.now();
  state.idlePausedAt = null;
  state.exerciseLog = [];
  state.restSecondsTotal = 0;
  clearTimer();
  startWorkoutClock();
  saveActiveWorkout();
  render();
}

function openExerciseImages(id){
  state.expandedExerciseId = id;
  render();
}
function closeExerciseImages(){
  state.expandedExerciseId = null;
  render();
}

function toggleExercise(id){
  const ex = state.routine.find(item => item.id === id);
  if(!ex) return;
  touchWorkoutActivity();
  const index = state.completedExerciseIds.indexOf(id);
  if(index >= 0){
    state.completedExerciseIds.splice(index, 1);
    state.exerciseLog = state.exerciseLog.filter(entry => entry.id !== id);
  } else {
    state.completedExerciseIds.push(id);
    // El checklist no impone un cronómetro de trabajo; para las estimaciones se conserva
    // la duración configurada por serie cuando el usuario confirma el ejercicio completo.
    for(let set = 0; set < (ex.sets || 1); set++){
      state.exerciseLog.push({ id: ex.id, group: ex.group, seconds: state.workSeconds });
    }
  }
  saveActiveWorkout();
  render();
}

function startRest(){
  touchWorkoutActivity();
  clearTimer();
  state.restSecondsLeft = REST;
  saveActiveWorkout();
  state.timerId = setInterval(()=>{
    state.restSecondsLeft--;
    if(state.restSecondsLeft <= 0){
      state.restSecondsLeft = 0;
      clearTimer();
    }
    render();
  }, 1000);
  render();
}

// Pausa el entrenamiento (ej. si te interrumpen): detiene el timer sin perder el progreso.
function pauseWorkout(){
  if(state.paused || !state.timerId) return;
  clearTimer();
  state.paused = true;
  state.pausedAt = Date.now();
  render();
}
// Al reanudar, corremos las marcas de tiempo hacia adelante lo que duró la pausa,
// para que el tiempo real trabajado (calorías) no cuente el rato en pausa.
function resumeWorkout(){
  if(!state.paused) return;
  const pausedMs = Date.now() - state.pausedAt;
  if(state.segmentStartedAt) state.segmentStartedAt += pausedMs;
  if(state.startedAt) state.startedAt += pausedMs;
  state.paused = false;
  state.pausedAt = null;
  state.timerId = setInterval(tick, 1000);
  render();
}

// Cierra el segmento actual (serie de trabajo o descanso) y registra el tiempo REAL transcurrido,
// para que las calorías se calculen sobre duración real y no sobre los segundos nominales.
function closeSegment(kind){
  if(!state.segmentStartedAt) return;
  const elapsed = Math.max(0, (Date.now() - state.segmentStartedAt) / 1000);
  if(kind === 'workout'){
    const entry = state.plan[state.step];
    if(entry) state.exerciseLog.push({ id: entry.exercise.id, group: entry.exercise.group, seconds: elapsed });
  } else {
    state.restSecondsTotal += elapsed;
  }
}

function tick(){
  state.secondsLeft--;
  if(state.secondsLeft < 0){
    playBeep();
    if(state.screen === 'workout'){
      closeSegment('workout');
      if(state.step === state.plan.length-1){
        clearTimer();
        finishWorkout();
      } else {
        state.screen = 'rest';
        state.secondsLeft = REST;
        state.segmentStartedAt = Date.now();
      }
    } else if(state.screen === 'rest'){
      closeSegment('rest');
      state.step++;
      state.screen = 'workout';
      state.secondsLeft = state.workSeconds;
      state.segmentStartedAt = Date.now();
    }
  }
  render();
}
function skipStep(){
  if(state.screen === 'workout'){
    closeSegment('workout');
    if(state.step === state.plan.length-1){ clearTimer(); finishWorkout(); }
    else { state.screen='rest'; state.secondsLeft=REST; state.segmentStartedAt = Date.now(); }
  } else if(state.screen === 'rest'){
    closeSegment('rest');
    state.step++; state.screen='workout'; state.secondsLeft=state.workSeconds; state.segmentStartedAt = Date.now();
  }
  render();
}
function requestEndEarly(){
  state.confirmEndEarly = true;
  render();
}
function cancelEndEarly(){
  state.confirmEndEarly = false;
  render();
}
function endWorkoutEarly(){
  if(state.paused){
    // descuenta el rato en pausa antes de cerrar el segmento, igual que al reanudar
    const pausedMs = Date.now() - state.pausedAt;
    if(state.segmentStartedAt) state.segmentStartedAt += pausedMs;
    if(state.startedAt) state.startedAt += pausedMs;
    state.paused = false;
    state.pausedAt = null;
  }
  closeSegment(state.screen === 'rest' ? 'rest' : 'workout');
  clearTimer();
  state.confirmEndEarly = false;
  finishWorkout();
}
function endWithoutExercises(){
  state.confirmEndEarly = false;
  if(state.completedExerciseIds.length){ finishWorkout(); return; }
  clearTimer();
  clearWorkoutClock();
  clearActiveWorkout();
  const rec = state.cardioRecord;
  const cardioLater = state.cardioPlan.when === 'final';
  if(!rec && !cardioLater){ newRoutine(); return; }
  const endAt = Date.now();
  const session = cardioOnlySession(endAt, rec);
  state.cardioRecord = null;
  saveHistorySession(session);
  autoSyncIfConnected();
  state.dashboardStatus = 'idle'; state.dashboard = null;
  state.lastSession = session;
  state.idlePausedAt = null;
  state.workoutRecovered = false;
  state.healthLogStatus = 'idle';
  state.feedbackSaveStatus = 'idle';
  if(cardioLater){ enterCardio('final', sessionKey(session)); return; }
  state.screen = 'done';
  render();
}
// Cómo llegaste a entrenar: sueño y FC en reposo (si la lectura de Salud sigue vigente),
// cómo te sentías y el nivel de intensidad. El dashboard lo cruza con volumen y dificultad.
function sessionCheckin(){
  const h = (typeof GymHealth !== 'undefined' && state.health) ? GymHealth.stored(state.health) : null;
  const out = {
    feeling: state.feeling || null,
    level: (state.intensityResult && state.intensityResult.level) || null,
    sleepHours: h && typeof h.sleepHours === 'number' ? h.sleepHours : null,
    restingHR: h && typeof h.restingHR === 'number' ? h.restingHR : null,
  };
  const pain = (state.painZones||[]).filter(z => z !== 'ninguno');
  if(pain.length) out.painZones = pain;
  return out;
}
// Sesión sin ejercicios de fuerza: 0 min y 0 kcal propios; el cardio va aparte en session.cardio.
function cardioOnlySession(endAt, cardio){
  const s = {
    date: new Date(endAt).toISOString().slice(0,10),
    completedAt: new Date(endAt).toISOString(),
    exerciseIds: [], exerciseNames: [], groups: [],
    workoutStyle: state.workoutStyle,
    stationsCompleted: 0, stationsPlanned: state.plan.length,
    finishedEarly: true,
    durationMinutes: 0, esCardio: true, calories: 0,
    exerciseWeights: {}, exerciseSetsCompleted: {}, exercisePlannedSets: {},
    cardioOnly: true,
    checkin: sessionCheckin(),
  };
  if(cardio) s.cardio = cardio;
  return s;
}

// opts.endAt: hora de cierre real (ej. la última actividad de una rutina cerrada por inactividad).
function finishWorkout(opts){
  if(state.completedExerciseIds.length === 0) return;
  clearTimer();
  clearWorkoutClock();
  const endAt = (opts && opts.endAt) || state.idlePausedAt || Date.now();
  state.idlePausedAt = null;
  const today = new Date(endAt).toISOString().slice(0,10);
  const completedAt = new Date(endAt).toISOString();
  const durationMinutes = state.startedAt
    ? Math.max(1, Math.round((endAt-state.startedAt)/60000))
    : Math.round(state.plan.length*(state.workSeconds+REST)/60);

  // ejercicios REALMENTE trabajados (importante si se terminó antes de tiempo: no asumir toda la rutina)
  const doneIds = [...new Set(state.exerciseLog.map(e=>e.id))];
  const doneExercises = doneIds.map(id => state.routine.find(e=>e.id===id)).filter(Boolean);
  const groupCounts = {};
  doneExercises.forEach(e=>{ groupCounts[e.group] = (groupCounts[e.group]||0)+1; });
  const esCardio = doneExercises.length ? (groupCounts.cardio||0) >= doneExercises.length/2 : false;

  const bodyWeightKg = loadSettings().weightKg || null;
  const calories = computeCalories(state.exerciseLog, state.restSecondsTotal, bodyWeightKg);

  const stationsPlanned = state.plan.length;
  const stationsCompleted = Math.min(stationsPlanned, state.exerciseLog.length);

  // peso usado y series realmente completadas por ejercicio (para la sugerencia de la próxima vez)
  const exerciseSetsCompleted = {};
  state.exerciseLog.forEach(e=>{ exerciseSetsCompleted[e.id] = (exerciseSetsCompleted[e.id]||0) + 1; });
  const exerciseWeights = {};
  const exercisePlannedSets = {};
  doneExercises.forEach(e=>{
    if(e.weightKg != null) exerciseWeights[e.id] = e.weightKg;
    exercisePlannedSets[e.id] = e.sets;
  });

  const session = {
    date: today,
    completedAt,
    exerciseIds: doneExercises.map(e=>e.id),
    exerciseNames: doneExercises.map(e=>`${e.name} (${e.sets}×${displayReps(e)})`),
    groups: [...new Set(doneExercises.map(e=>e.group))],
    workoutStyle: state.workoutStyle,
    stationsCompleted,
    stationsPlanned,
    finishedEarly: stationsCompleted < stationsPlanned,
    durationMinutes,
    esCardio,
    calories,
    exerciseWeights,
    exerciseSetsCompleted,
    exercisePlannedSets,
    checkin: sessionCheckin(),
  };
  // Cardio hecho al principio: viaja con la sesión. Su tiempo y kcal NO se suman a los de fuerza.
  if(state.cardioRecord) session.cardio = state.cardioRecord;
  state.cardioRecord = null;
  saveHistorySession(session);
  clearActiveWorkout();
  autoSyncIfConnected();
  state.dashboardStatus = 'idle'; state.dashboard = null; // el historial cambió, recalcular al volver a entrar
  state.lastSession = session;
  state.workoutRecovered = false;
  state.healthLogStatus = 'idle';
  state.feedbackSaveStatus = 'idle';
  if(state.cardioPlan.when === 'final'){
    enterCardio('final', sessionKey(session));
    return;
  }
  state.screen = 'done';
  render();
}

/* ---------- Cardio aparte (al principio o al final de la rutina) ---------- */
const CARDIO_WATCH_SHORTCUT = 'Rutina Gym - Iniciar Cardio';
const CARDIO_WATCH_END_SHORTCUT = 'Rutina Gym - Terminar Cardio';

function setCardioWhen(when){
  state.cardioPlan.when = state.cardioPlan.when === when ? null : when;
  render();
}
function setCardioType(id){
  if(!GymCardio.type(id)) return;
  state.cardioPlan.type = id;
  saveSettings({ ...loadSettings(), cardio: { type: id, mode: state.cardioPlan.mode } });
  render();
}
function setCardioMode(mode){
  state.cardioPlan.mode = mode === 'manual' ? 'manual' : 'watch';
  saveSettings({ ...loadSettings(), cardio: { type: state.cardioPlan.type, mode: state.cardioPlan.mode } });
  render();
}
// Botón "Empezar" de la vista previa: con cardio al principio, primero el cardio.
function beginFromOverview(){
  if(state.cardioPlan.when === 'inicio') enterCardio('inicio');
  else startWorkout();
}
function enterCardio(phase, key){
  state.cardioRun = { phase, startedAt: null, endedAt: null, minutesInput: '', sessionKey: key || null };
  state.cardioError = '';
  state.screen = 'cardio';
  state.tab = 'rutina';
  saveActiveCardio();
  render();
}
function saveActiveCardio(){
  if(!state.cardioRun) return;
  const draft = {
    run: state.cardioRun,
    plan: state.cardioPlan,
    workout: state.cardioRun.phase === 'inicio' && state.routine.length ? workoutDraftData() : null,
  };
  try{ localStorage.setItem(LS_ACTIVE_CARDIO, JSON.stringify(draft)); }catch(e){}
}
function clearActiveCardio(){
  try{ localStorage.removeItem(LS_ACTIVE_CARDIO); }catch(e){}
}
// Vuelve a la pantalla de cardio si la PWA se recargó al ir y volver de Atajos o del reloj.
function restoreActiveCardio(){
  try{
    const raw = localStorage.getItem(LS_ACTIVE_CARDIO);
    if(!raw) return false;
    const draft = JSON.parse(raw);
    if(!draft || !draft.run || !draft.plan) return false;
    if(draft.run.phase === 'inicio'){
      if(!applyWorkoutDraft(draft.workout)) { clearActiveCardio(); return false; }
    } else {
      const session = loadHistory().find(s => sessionKey(s) === draft.run.sessionKey);
      if(!session){ clearActiveCardio(); return false; }
      state.lastSession = session;
    }
    state.cardioPlan = draft.plan;
    state.cardioRun = draft.run;
    state.screen = 'cardio';
    state.tab = 'rutina';
    if(state.cardioRun.startedAt && !state.cardioRun.endedAt) startCardioClock();
    return true;
  }catch(e){ return false; }
}
function startCardioClock(){
  if(state.cardioClockId) return;
  state.cardioClockId = setInterval(()=>{ if(state.screen === 'cardio') render(); }, 1000);
}
function stopCardioClock(){
  if(state.cardioClockId){ clearInterval(state.cardioClockId); state.cardioClockId = null; }
}
// Abre el atajo que inicia el entrenamiento en el Apple Watch. Sin x-callback: el regreso de
// Atajos abre Safari, no la PWA instalada; el usuario vuelve a la app por su cuenta.
function startCardioOnWatch(){
  const t = GymCardio.type(state.cardioPlan.type);
  if(!state.cardioRun || !t) return;
  state.cardioRun.startedAt = Date.now();
  saveActiveCardio();
  startCardioClock();
  render();
  window.location.href = `shortcuts://run-shortcut?name=${encodeURIComponent(CARDIO_WATCH_SHORTCUT)}`
    + `&input=text&text=${encodeURIComponent(t.watchType)}`;
}
// Para cuando el entrenamiento se inició directamente en el reloj.
function markCardioStarted(){
  if(!state.cardioRun) return;
  state.cardioRun.startedAt = Date.now();
  saveActiveCardio();
  startCardioClock();
  render();
}
// alsoEndWatch: abre el atajo que termina el entreno activo del reloj. Sin él (ya se terminó
// en el reloj) solo se anota la hora de fin.
function finishCardioWatch(alsoEndWatch){
  if(!state.cardioRun) return;
  state.cardioRun.endedAt = Date.now();
  completeCardio(GymCardio.record(state.cardioPlan, { startedAt: state.cardioRun.startedAt, endedAt: state.cardioRun.endedAt }));
  if(alsoEndWatch) window.location.href = `shortcuts://run-shortcut?name=${encodeURIComponent(CARDIO_WATCH_END_SHORTCUT)}`;
}
function setCardioMinutesInput(value){
  if(!state.cardioRun) return;
  state.cardioRun.minutesInput = value;
  saveActiveCardio();
  render(); // actualiza la estimación de kcal; render() conserva el foco del campo
}
function saveCardioManual(){
  if(!state.cardioRun) return;
  const input = document.getElementById('cardioMinutes');
  const value = input ? input.value : state.cardioRun.minutesInput;
  const rec = GymCardio.record(state.cardioPlan, { minutes: value, weightKg: loadSettings().weightKg || null });
  if(!rec){
    state.cardioError = 'Escribe los minutos de cardio (por ejemplo 20).';
    render();
    return;
  }
  completeCardio(rec);
}
function skipCardio(){ completeCardio(null); }
function completeCardio(rec){
  const run = state.cardioRun;
  stopCardioClock();
  clearActiveCardio();
  state.cardioRun = null;
  state.cardioError = '';
  if(!run) return;
  if(run.phase === 'inicio'){
    state.cardioRecord = rec;
    startWorkout();
    return;
  }
  // Sesión sin ejercicios cuyo cardio final también se saltó: no queda nada que guardar.
  if(!rec){
    const pending = loadHistory().find(s => sessionKey(s) === run.sessionKey);
    if(pending && pending.cardioOnly && !pending.cardio){
      const h = loadHistory().filter(s => sessionKey(s) !== run.sessionKey);
      try{ localStorage.setItem(LS_HISTORY, JSON.stringify(h)); }catch(e){}
      autoSyncIfConnected();
      state.lastSession = null;
      newRoutine();
      return;
    }
  }
  // Al final: la sesión ya está guardada; se le agrega el cardio y se vuelve a respaldar.
  if(rec){
    updateHistorySession(run.sessionKey, s => { s.cardio = rec; });
    if(state.lastSession && sessionKey(state.lastSession) === run.sessionKey) state.lastSession.cardio = rec;
    autoSyncIfConnected();
  }
  state.screen = 'done';
  render();
}
function newRoutine(){
  clearTimer();
  clearWorkoutClock();
  clearActiveWorkout();
  state.screen = 'checkin';
  state.step = 0;
  state.feeling = 'normal';
  state.painZones = [];
  state.intensityOverride = null;
  state.intensityResult = null;
  state.expandedExerciseId = null;
  state.workoutRecovered = false;
  state.idlePausedAt = null;
  state.lastActivityAt = null;
  stopCardioClock();
  clearActiveCardio();
  state.cardioPlan.when = null; // el cardio se decide en cada rutina
  state.cardioRun = null;
  state.cardioRecord = null;
  state.cardioError = '';
  // el historial cambió (se acaba de guardar/subir una sesión) — refresca la recomendación de la nube
  state.cloudRecommendation = null;
  state.cloudRecStatus = 'idle';
  render();
}
function goTab(tab){
  state.tab = tab;
  if(tab === 'dashboard') fetchDashboardData();
  render();
}
function saveWeight(){
  const input = document.getElementById('weightInput');
  const val = input ? parseFloat(input.value) : NaN;
  const unit = getWeightUnit();
  const kg = isNaN(val) ? NaN : (unit === 'lb' ? lbToKg(val) : val);
  if(!isNaN(kg) && kg >= 30 && kg <= 300){
    saveSettings({ ...loadSettings(), weightKg: kg });
    state.weightSaveStatus = 'ok';
  } else {
    state.weightSaveStatus = 'error';
  }
  render();
}
function setWeightUnit(unit){
  saveSettings({ ...loadSettings(), weightUnit: unit });
  render();
}

/* ================= RENDER ================= */
function render(){
  const app = document.getElementById('app');
  // Si el usuario está escribiendo en el campo de peso corporal, un re-render de fondo
  // (p.ej. una sincronización con la nube resolviendo) no debe borrarle lo que ya tecleó.
  const active = document.activeElement;
  const preserveId = active && ['weightInput','cardioMinutes'].includes(active.id) ? active.id : null;
  const preserve = preserveId ? { id: preserveId, value: active.value, start: active.selectionStart, end: active.selectionEnd } : null;
  // Animaciones de entrada solo cuando algo aparece de verdad (cambio de pantalla dentro de
  // un mismo tab, o el visor de imágenes que se abre), nunca en cada redibujado.
  const screenKey = state.tab === 'rutina' ? `${state.tab}:${state.screen}` : state.tab;
  const screenChanged = render._lastScreen !== undefined && render._lastScreen !== screenKey
    && render._lastTab === state.tab; // cambiar de tab es frecuente: sin animación
  const canQuery = typeof app.querySelector === 'function';
  const hadModal = canQuery && !!app.querySelector('.exercise-modal');
  app.innerHTML = `<div class="screen${screenChanged ? ' screen-enter' : ''}">${renderContent()}</div>` + renderTabbar();
  if(screenChanged && typeof window.scrollTo === 'function') window.scrollTo(0, 0);
  const modal = canQuery ? app.querySelector('.exercise-modal') : null;
  if(modal && !hadModal) modal.classList.add('enter');
  render._lastScreen = screenKey;
  render._lastTab = state.tab;
  if(preserve){
    const el = document.getElementById(preserve.id);
    if(el){
      el.value = preserve.value;
      el.focus();
      if(el.setSelectionRange && preserve.start != null) el.setSelectionRange(preserve.start, preserve.end);
    }
  }
}

function renderTabbar(){
  return `
    <div class="tabbar">
      <button class="tab ${state.tab==='rutina'?'active':''}" onclick="goTab('rutina')">
        <span class="ic">🏋️</span>Rutina
      </button>
      <button class="tab ${state.tab==='historial'?'active':''}" onclick="goTab('historial')">
        <span class="ic">📅</span>Historial
      </button>
      <button class="tab ${state.tab==='dashboard'?'active':''}" onclick="goTab('dashboard')">
        <span class="ic">📊</span>Dashboard
      </button>
      <button class="tab ${state.tab==='nube'?'active':''}" onclick="goTab('nube')">
        <span class="ic">☁️</span>Nube
      </button>
      <button class="tab ${state.tab==='ajustes'?'active':''}" onclick="goTab('ajustes')">
        <span class="ic">⚙️</span>Ajustes
      </button>
    </div>`;
}

function renderContent(){
  if(state.tab === 'historial') return renderHistorial();
  if(state.tab === 'dashboard') return renderDashboard();
  if(state.tab === 'nube') return renderNube();
  if(state.tab === 'ajustes') return renderAjustes();
  // tab rutina
  switch(state.screen){
    case 'checkin': return renderCheckin();
    case 'equip': return renderEquip();
    case 'muscles': return renderMuscles();
    case 'overview': return renderOverview();
    case 'workout': return renderWorkout();
    case 'rest': return renderRest();
    case 'done': return renderDone();
    case 'cardio': return renderCardio();
    default: return renderCheckin();
  }
}

function renderCheckin(){
  const feelingItems = FEELING_OPTIONS.map(f=>{
    const sel = state.feeling === f.id;
    return `<div class="equip-item ${sel?'selected':''}" onclick="selectFeeling('${f.id}')">
      <span class="icon">${f.icon}</span><span class="label">${f.label}</span>
    </div>`;
  }).join('');

  const painItems = PAIN_ZONES.map(z=>{
    const sel = state.painZones.includes(z.id);
    return `<div class="equip-item ${sel?'selected':''}" onclick="togglePainZone('${z.id}')">
      <span class="icon">${z.icon}</span><span class="label">${z.label}</span>
    </div>`;
  }).join('');

  const currentHealth = GymHealth.stored(state.health);
  const healthMessages = {
    'update-shortcut': 'Actualiza el atajo de Salud para corregir el cálculo del sueño.',
    'invalid-samples': 'No pudimos interpretar los intervalos de sueño. Revisa el atajo antes de sincronizar.',
    'no-data': currentHealth && currentHealth.restingHR != null
      ? 'Llegó la FC, pero no el sueño. En Salud > Compartir > Apps > Atajos, activa el permiso Sueño y vuelve a sincronizar.'
      : 'No hay intervalos de sueño disponibles en las últimas 24 h. Revisa los datos y permisos en Salud.',
    'stale': 'Los datos de Salud están vencidos. Vuelve a sincronizar.',
  };
  const healthSection = `
    ${currentHealth ? `<p style="text-align:center;font-size:12.5px;color:var(--chalk-dim);margin:10px 0 0;">🍏 Sueño (últimas 24 h) ${currentHealth.sleepHours!=null?currentHealth.sleepHours.toFixed(1)+'h':'—'} · FC reposo ${currentHealth.restingHR!=null?currentHealth.restingHR+' bpm':'—'} <span style="opacity:.6;">(${timeAgo(currentHealth.syncedAt)})</span></p>
    ${healthMessages[currentHealth.sleepStatus] ? `<p class="sub">${healthMessages[currentHealth.sleepStatus]}</p>` : ''}` : ''}
    <button class="btn-ghost btn-block" style="margin-top:10px;" onclick="openHealthSyncShortcut()">🍏 Sincronizar con Apple Health</button>
    ${state.healthSyncMessage ? `<p class="sub" style="margin-top:8px;">${state.healthSyncMessage}</p>` : ''}
    <p style="text-align:center;font-size:12px;"><a href="https://www.icloud.com/shortcuts/39741aae63a94eedae1501ccaf5903df" style="color:var(--accent);">Actualizar atajo de Salud</a><br>Reinstala «Rutina Gym - Leer Salud v2» para que devuelva los datos a la app. No descargues el archivo desde GitHub.</p>`;

  const computed = computeIntensityLevel(state.feeling, state.painZones, state.health);
  const effectiveLevel = state.intensityOverride || computed.level;
  const levelIcons = { suave:'😌', normal:'👍', desafiante:'💪' };
  const levelLabels = { suave:'Suave', normal:'Normal', desafiante:'Desafiante' };

  let displayNote;
  if(state.intensityOverride && state.intensityOverride !== computed.level){
    displayNote = `Hoy: rutina ${levelLabels[effectiveLevel]} (ajustado manualmente).`;
    const realPainZones = state.painZones.filter(z => z !== 'ninguno');
    if(realPainZones.length){
      const zoneLabels = realPainZones.map(z => ((PAIN_ZONES.find(p=>p.id===z)||{}).label || z).toLowerCase());
      displayNote += ` Evitamos ejercicios de ${zoneLabels.join(', ')}.`;
    }
  } else {
    displayNote = computed.note;
  }

  const overridePills = ['suave','normal','desafiante'].map(lvl=>`
    <button class="style-opt ${effectiveLevel===lvl?'active':''}" onclick="setIntensityOverride('${lvl}')">${levelIcons[lvl]} ${levelLabels[lvl]}</button>
  `).join('');

  return `
    ${renderIdleClosedNotice()}
    <header>
      <div class="eyebrow">Paso 1 de 3</div>
      <h1>¿Cómo te sientes hoy?</h1>
      <div class="sub">Esto ajusta la intensidad de toda la rutina</div>
    </header>
    <div class="equip-grid">${feelingItems}</div>

    <header style="margin-top:22px;">
      <div class="eyebrow">Dolor o molestia</div>
      <h1 style="font-size:19px;">¿Alguna zona te está molestando?</h1>
      <div class="sub">Puedes marcar más de una — evitamos ejercicios que la carguen</div>
    </header>
    <div class="equip-grid">${painItems}</div>

    ${healthSection}

    <div class="card" style="border-color:var(--accent);margin-top:16px;">
      <div class="eyebrow" style="margin-bottom:6px;">${levelIcons[effectiveLevel]} Nivel calculado</div>
      <p style="font-size:14px;margin:0 0 12px;line-height:1.5;">${displayNote}</p>
      <div class="style-toggle">${overridePills}</div>
    </div>

    ${renderCardioChoice()}

    <button class="btn-primary btn-block" style="margin-top:14px;" onclick="confirmCheckin()">Continuar</button>
  `;
}

// Tarjeta del check-in: ¿cardio hoy? ¿al principio o al final? tipo y cómo se registra.
function renderCardioChoice(){
  const p = state.cardioPlan;
  const whenPills = [['inicio','⏮ Al principio'],['final','⏭ Al final']].map(([id,label])=>`
    <button class="style-opt ${p.when===id?'active':''}" onclick="setCardioWhen('${id}')">${label}</button>`).join('');
  const details = p.when ? `
    <div class="equip-grid" style="margin-top:12px;">${GymCardio.TYPES.map(t=>`
      <div class="equip-item ${p.type===t.id?'selected':''}" onclick="setCardioType('${t.id}')">
        <span class="icon">${t.icon}</span><span class="label">${t.label}</span>
      </div>`).join('')}
    </div>
    <div class="style-toggle" style="margin-top:12px;">
      <button class="style-opt ${p.mode==='watch'?'active':''}" onclick="setCardioMode('watch')">⌚ Con Apple Watch</button>
      <button class="style-opt ${p.mode==='manual'?'active':''}" onclick="setCardioMode('manual')">✍️ Sin reloj</button>
    </div>
    <p style="font-size:12px;color:var(--chalk-dim);margin:10px 0 0;line-height:1.5;">${p.mode==='watch'
      ? 'El reloj registra el cardio en Salud. Aquí solo queda anotado; no se suma al tiempo ni a las calorías de la rutina.'
      : 'Al terminar escribes cuántos minutos hiciste; calculamos las calorías y lo enviamos a Salud como un entrenamiento aparte.'}</p>` : '';
  return `
    <div class="card" style="margin-top:16px;">
      <div class="eyebrow" style="margin-bottom:6px;">🏃 Cardio</div>
      <p style="font-size:14px;margin:0 0 12px;">¿Haces cardio hoy? Toca de nuevo para quitarlo.</p>
      <div class="style-toggle">${whenPills}</div>
      ${details}
    </div>`;
}

function formatClock(ms){
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600), m = Math.floor(total % 3600 / 60), s = total % 60;
  const mmss = `${String(m).padStart(h ? 2 : 1,'0')}:${String(s).padStart(2,'0')}`;
  return h ? `${h}:${mmss}` : mmss;
}

function renderCardio(){
  const run = state.cardioRun;
  const t = GymCardio.type(state.cardioPlan.type);
  if(!run || !t) return renderCheckin();
  const phaseLabel = run.phase === 'inicio' ? 'Antes de la rutina' : 'Después de la rutina';
  const next = run.phase === 'inicio' ? 'Ir a la rutina' : 'Terminar';
  let body;
  if(state.cardioPlan.mode === 'watch'){
    body = run.startedAt ? `
      <div class="card done-screen">
        <div class="big-num">${formatClock(Date.now() - run.startedAt)}</div>
        <p>Tiempo desde que empezaste (referencia; el dato oficial es el del reloj).</p>
      </div>
      <button class="btn-primary btn-block" onclick="finishCardioWatch(true)">⏹ Terminar en el reloj · ${next}</button>
      <p class="sub">Abre el atajo «${CARDIO_WATCH_END_SHORTCUT}», que termina el entreno del Apple Watch. Luego vuelve a esta app.</p>
      <button class="btn-ghost btn-block" style="margin-top:10px;" onclick="finishCardioWatch(false)">Ya lo terminé en el reloj</button>` : `
      <button class="btn-primary btn-block" onclick="startCardioOnWatch()">⌚ Iniciar en el Apple Watch</button>
      <p class="sub">Abre el atajo «${CARDIO_WATCH_SHORTCUT}», que inicia ${t.label.toLowerCase()} en el reloj. Luego vuelve a esta app.</p>
      <button class="btn-ghost btn-block" style="margin-top:10px;" onclick="markCardioStarted()">Ya lo inicié en el reloj</button>`;
  } else {
    const weightKg = loadSettings().weightKg || null;
    const preview = GymCardio.kcal(t.id, run.minutesInput, weightKg);
    body = `
      <div class="card">
        <label for="cardioMinutes" class="eyebrow" style="display:block;margin-bottom:8px;">¿Cuántos minutos hiciste?</label>
        <input id="cardioMinutes" type="number" inputmode="decimal" min="1" max="600" step="1" placeholder="20"
          value="${run.minutesInput || ''}" oninput="setCardioMinutesInput(this.value)"
          style="width:100%;font-size:24px;padding:10px;border-radius:10px;">
        <p style="font-size:12.5px;color:var(--chalk-dim);margin:10px 0 0;">${weightKg
          ? (preview != null ? `≈ ${preview} kcal (MET ${t.met} × tu peso × minutos).` : `Calculamos las calorías con MET ${t.met} × tu peso × minutos.`)
          : 'Agrega tu peso en Ajustes para calcular las calorías.'}</p>
        ${state.cardioError ? `<p style="font-size:12.5px;color:var(--bad);margin:8px 0 0;">${state.cardioError}</p>` : ''}
      </div>
      <button class="btn-primary btn-block" onclick="saveCardioManual()">Guardar cardio · ${next}</button>
      <p class="sub">Se envía a Salud como «${t.label}» cuando toques «Registrar en Apple Health» al final.</p>`;
  }
  return `
    <header><div class="eyebrow">${phaseLabel}</div><h1>${t.icon} ${t.label}</h1></header>
    ${body}
    <div style="text-align:center;margin-top:12px;">
      <button class="btn-ghost" style="background:none;border:none;color:var(--chalk-dim);font-size:12.5px;text-decoration:underline;" onclick="skipCardio()">Saltar el cardio</button>
    </div>`;
}

function renderCardioSummary(c){
  if(!c) return '';
  const t = GymCardio.type(c.type);
  const name = t ? `${t.icon} ${t.label}` : c.label;
  const when = c.when === 'final' ? 'al final' : 'al principio';
  const detail = c.mode === 'watch'
    ? `${c.minutes != null ? `${Math.round(c.minutes)} min · ` : ''}registrado por el Apple Watch (no se vuelve a enviar a Salud)`
    : `${c.minutes} min${c.kcal != null ? ` · ${c.kcal} kcal` : ''} · ${c.sentToHealth ? 'enviado a Salud ✅' : 'se envía a Salud con «Registrar en Apple Health»'}`;
  return `<div class="card">
      <div class="eyebrow" style="margin-bottom:6px;">Cardio ${when}</div>
      <p style="font-size:14px;margin:0;">${name}</p>
      <p style="font-size:12.5px;color:var(--chalk-dim);margin:4px 0 0;">${detail}</p>
    </div>`;
}

function renderEquip(){
  const items = EQUIPMENT_OPTIONS.map(eq=>{
    const sel = state.equipment.includes(eq.id);
    return `<div class="equip-item ${sel?'selected':''}" onclick="toggleEquip('${eq.id}')">
      <span class="icon">${eq.icon}</span><span class="label">${eq.label}</span>
    </div>`;
  }).join('');
  return `
    <header>
      <div class="eyebrow">Paso 2 de 3</div>
      <h1>¿Qué equipo tienes hoy?</h1>
      <div class="sub">Marca o desmarca según lo que tengas disponible</div>
    </header>
    <button class="btn-ghost btn-block" style="margin:16px 0 0;border-color:var(--accent);color:var(--accent);" onclick="selectCompleteGym()">🏢 Gimnasio completo · selección Smart Fit</button>
    <div class="sub" style="text-align:center;margin-top:7px;">Peso libre, barras, bancos, poleas, máquinas de pierna, dominadas y cardio.</div>
    <div class="equip-grid">${items}</div>
    <button class="btn-primary btn-block" onclick="confirmEquip()">Continuar</button>
    <div style="text-align:center;margin-top:10px;">
      <button class="btn-ghost" style="background:none;border:none;color:var(--chalk-dim);font-size:12.5px;text-decoration:underline;" onclick="backToCheckin()">← Volver al check-in</button>
    </div>
  `;
}

function renderCloudRecommendation(){
  if(state.cloudRecStatus === 'loading'){
    return `<div class="card" style="padding:12px 14px;"><p style="font-size:12.5px;color:var(--chalk-dim);margin:0;">📊 Revisando tu historial en la nube...</p></div>`;
  }
  if(state.cloudRecStatus === 'ready' && state.cloudRecommendation){
    const rec = state.cloudRecommendation;
    return `
      <div class="card" style="border-color:var(--accent);padding:14px;">
        <p style="font-size:11.5px;letter-spacing:1px;text-transform:uppercase;color:var(--chalk-dim);margin:0 0 8px;">📊 Basado en tu historial (nube)</p>
        <p style="font-size:17px;font-weight:800;margin:0 0 4px;">Pre-seleccionamos: ${rec.labels.join(' y ')}</p>
        <p style="font-size:12.5px;color:var(--chalk-dim);margin:0 0 10px;">${rec.detail}. Ajusta libremente los tiles de abajo si no estás de acuerdo.</p>
        <button class="btn-ghost" style="border:none;background:none;color:var(--accent);font-size:12px;text-decoration:underline;padding:0;" onclick="useRecommendation()">🔁 Volver a esta recomendación</button>
      </div>`;
  }
  return '';
}

function renderMuscles(){
  const history = loadHistory();
  const realPainZones = state.painZones.filter(z => z !== 'ninguno');
  const groupsWithPainWarning = new Set();
  realPainZones.forEach(z => (PAIN_GROUP_WARNING[z]||[]).forEach(g => groupsWithPainWarning.add(g)));

  const items = MUSCLE_GROUPS.map(m=>{
    const sel = state.muscleGroups.includes(m.id);
    const hrs = hoursSinceGroupTrained(m.id, history);
    const recoveryWarn = hrs != null && hrs < RECOVERY_HOURS;
    const painWarn = groupsWithPainWarning.has(m.id);
    let badge = '';
    if(painWarn) badge = `<div class="recovery-badge">⚠️ dolor marcado</div>`;
    else if(recoveryWarn) badge = `<div class="recovery-badge">⚠️ ${formatHoursAgo(hrs)}</div>`;
    return `<div class="equip-item ${sel?'selected':''}" onclick="toggleMuscle('${m.id}')">
      <span class="icon">${m.icon}</span><span class="label">${m.label}</span>${badge}
    </div>`;
  }).join('');

  const selectedWarnings = MUSCLE_GROUPS.filter(m=>{
    if(!state.muscleGroups.includes(m.id)) return false;
    const hrs = hoursSinceGroupTrained(m.id, history);
    return hrs != null && hrs < RECOVERY_HOURS && !groupsWithPainWarning.has(m.id);
  });
  const recoveryNote = selectedWarnings.length
    ? `<div class="card" style="border-color:var(--bad);padding:12px 14px;">
        <p style="font-size:12.5px;color:var(--chalk-dim);margin:0;">⚠️ ${selectedWarnings.map(m=>`${m.label} ${formatHoursAgo(hoursSinceGroupTrained(m.id,history))}`).join(', ')} — quizás no se ha recuperado del todo. Puedes continuar si te sientes bien.</p>
      </div>`
    : '';
  const cloudGateNote = state.cloudGateStatus === 'syncing'
    ? `<div class="card" style="border-color:var(--accent);padding:12px 14px;"><p style="font-size:12.5px;margin:0;color:var(--chalk-dim);">☁️ Conectando y restaurando tu respaldo en la nube antes de crear la rutina…</p></div>`
    : state.cloudGateStatus === 'error'
      ? `<div class="card" style="border-color:var(--bad);padding:12px 14px;"><p style="font-size:12.5px;margin:0;color:var(--chalk-dim);">⚠️ Para proteger tu historial debes conectar y restaurar tu respaldo en la nube antes de generar la rutina. Revisa la conexión e inténtalo otra vez.</p></div>` : '';

  return `
    <header>
      <div class="eyebrow">Paso 3 de 3</div>
      <h1>¿Qué te sientes en condición de trabajar?</h1>
      <div class="sub">Desmarca zonas con fatiga o molestia</div>
    </header>
    ${renderCloudRecommendation()}
    <div class="equip-grid">${items}</div>
    ${recoveryNote}
    ${cloudGateNote}
    <button class="btn-primary btn-block" style="margin-top:10px;" onclick="confirmMuscles()" ${state.cloudGateStatus==='syncing'?'disabled':''}>${state.cloudGateStatus==='syncing'?'Restaurando respaldo…':'Generar rutina'}</button>
    <div style="text-align:center;margin-top:10px;">
      <button class="btn-ghost" style="background:none;border:none;color:var(--chalk-dim);font-size:12.5px;text-decoration:underline;" onclick="backToEquip()">← Cambiar equipo</button>
    </div>
  `;
}

function renderOverview(){
  if(state.routine.length === 0){
    return `
      <header><div class="eyebrow">Rutina</div><h1>No hay ejercicios posibles</h1></header>
      <div class="card"><p style="color:var(--chalk-dim);font-size:13.5px;">No tienes equipo marcado que combine con los grupos musculares elegidos. Ajusta tu selección.</p>
      <button class="btn-ghost btn-block" onclick="backToMuscles()">← Ajustar selección</button></div>
    `;
  }
  const rows = state.routine.map((ex,i)=>`
    <div class="ex-row">
      <span>${ex.name}<br><span class="tag">${ex.group}</span></span>
      <span class="sets-editor">
        <button class="stepper" onclick="adjustSets(${i},-1)">−</button>
        <span class="sets-val">${ex.sets} series</span>
        <button class="stepper" onclick="adjustSets(${i},1)">+</button>
      </span>
    </div>
    ${/seg|min/.test(ex.reps) ? `<div class="ex-row" style="border-top:none;padding-top:0;"><span style="font-size:11.5px;color:var(--chalk-dim);">Duración sugerida</span><span class="sets-val">${displayReps(ex)}</span></div>` : `
    <div class="ex-row" style="border-top:none;padding-top:0;">
      <span style="font-size:11.5px;color:var(--chalk-dim);">Repeticiones por serie</span>
      <span class="sets-editor">
        <button class="stepper" onclick="adjustReps(${i},-1)">−</button>
        <span class="sets-val">${displayReps(ex)}</span>
        <button class="stepper" onclick="adjustReps(${i},1)">+</button>
      </span>
    </div>`}
    ${ex.weightKg != null ? `
    <div class="ex-row" style="border-top:none;padding-top:0;">
      <span style="font-size:11.5px;color:var(--chalk-dim);">${ex.isFirstTimeWeight ? 'Primera vez — empezamos conservador' : `Última vez: ${formatWeight(ex.lastWeightKg)}`}</span>
      <span class="sets-editor">
        <button class="stepper" onclick="adjustWeight(${i},-1)">−</button>
        <span class="sets-val">${formatWeight(ex.weightKg)}</span>
        <button class="stepper" onclick="adjustWeight(${i},1)">+</button>
      </span>
    </div>` : ''}
  `).join('');
  const skippedNote = state.skippedGroups && state.skippedGroups.length
    ? ' ⚠️ ' + state.skippedGroups.map(g=>{
        const label = (MUSCLE_GROUPS.find(m=>m.id===g)||{}).label || g;
        return `${label}: sin alternativa segura para tu dolor con el equipo de hoy, se omitió.`;
      }).join(' ')
    : '';
  // No hubo suficiente variedad de ejercicios distintos (con tu equipo/exclusiones de hoy) para
  // llegar al mínimo del nivel de intensidad — se muestra igual con los que sí hay, sin forzar.
  const shortfallNote = state.routineShortfall > 0
    ? ` ℹ️ Solo encontramos ${state.routine.length} ejercicios posibles con tu equipo y grupos de hoy.`
    : '';
  const intensityBanner = (state.intensityNote || shortfallNote)
    ? `<div class="card" style="border-color:var(--accent);"><p style="font-size:13px;color:var(--chalk-dim);margin:0;">${state.intensityNote}${skippedNote}${shortfallNote}</p></div>`
    : '';
  const totalStations = state.routine.reduce((total, ex)=>total + (ex.sets || 1), 0);
  return `
    <header>
      <div class="eyebrow">Tu rutina de hoy</div>
      <h1>${state.routine.length} ejercicios · ${totalStations} series</h1>
      <div class="sub">Marca cada ejercicio conforme lo completes</div>
    </header>
    ${intensityBanner}
    <div class="card">${rows}</div>
    <button class="btn-primary btn-block" onclick="beginFromOverview()">${state.cardioPlan.when==='inicio' ? 'Empezar con el cardio' : 'Empezar entrenamiento'}</button>
    <div style="display:flex;gap:10px;margin-top:10px;">
      <button class="btn-ghost" style="flex:1;font-size:13px;" onclick="regenerate()">🔄 Regenerar</button>
      <button class="btn-ghost" style="flex:1;font-size:13px;" onclick="backToMuscles()">← Ajustar</button>
    </div>
  `;
}

function renderProgress(){
  let segs='';
  for(let i=0;i<state.plan.length;i++){
    const doneCls = i<state.step ? 'done':'';
    let pct=0;
    if(i===state.step){ pct = state.screen==='workout' ? Math.round(((state.workSeconds-state.secondsLeft)/state.workSeconds)*100) : 100; }
    segs += `<div class="seg ${doneCls}"><div class="fill" style="width:${pct}%"></div></div>`;
  }
  return `<div class="progress-track">${segs}</div>`;
}

// Sin ejercicios marcados: terminar igual. Solo cuenta el cardio (si lo hubo); la fuerza queda en 0.
function renderEndWithoutExercises(){
  const hasCardio = !!state.cardioRecord || state.cardioPlan.when === 'final';
  if(!state.confirmEndEarly){
    return `<button class="btn-ghost btn-block finish-workout" onclick="requestEndEarly()">Terminar rutina sin ejercicios</button>`;
  }
  const msg = state.cardioRecord
    ? 'No marcaste ejercicios. Se guarda solo el cardio que hiciste al principio; la rutina de fuerza no cuenta tiempo ni calorías.'
    : state.cardioPlan.when === 'final'
      ? 'No marcaste ejercicios. Pasas directo al cardio y solo ese se guarda.'
      : 'No marcaste ejercicios ni hay cardio: la rutina se descarta y no se guarda nada.';
  return `
    <div style="margin-top:10px;padding:12px;background:var(--plate);border-radius:10px;">
      <p style="font-size:12.5px;color:var(--chalk-dim);margin:0 0 10px;">${msg}</p>
      <div style="display:flex;gap:8px;">
        <button class="btn-ghost" style="flex:1;color:var(--bad);border-color:var(--bad);" onclick="endWithoutExercises()">${hasCardio ? 'Sí, terminar' : 'Sí, descartar'}</button>
        <button class="btn-ghost" style="flex:1;" onclick="cancelEndEarly()">Seguir entrenando</button>
      </div>
    </div>`;
}

function renderEndEarlyControl(){
  if(state.confirmEndEarly){
    return `
      <div style="margin-top:10px;padding:12px;background:var(--plate);border-radius:10px;">
        <p style="font-size:12.5px;color:var(--chalk-dim);margin:0 0 10px;">¿Terminar la rutina ahora? Se guarda lo que llevas hasta aquí, con las calorías calculadas sobre lo que en verdad trabajaste.</p>
        <div style="display:flex;gap:8px;">
          <button class="btn-ghost" style="flex:1;color:var(--bad);border-color:var(--bad);" onclick="endWorkoutEarly()">Sí, terminar</button>
          <button class="btn-ghost" style="flex:1;" onclick="cancelEndEarly()">Seguir entrenando</button>
        </div>
      </div>`;
  }
  return `<button class="btn-ghost btn-block" style="margin-top:10px;color:var(--chalk-dim);font-size:12.5px;" onclick="requestEndEarly()">Terminar rutina antes de tiempo</button>`;
}

function renderPauseOverlay(){
  return `
    <div class="card" style="text-align:center;">
      <div class="eyebrow" style="margin-bottom:6px;">⏸ En pausa</div>
      <p style="color:var(--chalk-dim);font-size:13px;margin:0 0 16px;">El tiempo no corre mientras esté en pausa.</p>
      <button class="btn-primary btn-block" onclick="resumeWorkout()">▶ Reanudar</button>
      ${renderEndEarlyControl()}
    </div>
  `;
}

function renderIdlePauseBanner(){
  if(!state.idlePausedAt) return '';
  const minsLeft = Math.max(1, Math.ceil((state.lastActivityAt + IDLE_CLOSE_MS - Date.now())/60000));
  return `
    <div class="card" style="border-color:var(--accent);text-align:center;">
      <div class="eyebrow" style="margin-bottom:6px;">⏸ Pausada por inactividad</div>
      <p style="color:var(--chalk-dim);font-size:13px;margin:0 0 14px;">Llevas más de 20 minutos sin actividad, así que detuvimos el tiempo. Si no vuelves, la rutina se cierra en ${minsLeft} min.</p>
      <button class="btn-primary btn-block" onclick="resumeFromIdle()">▶ Reanudar</button>
    </div>`;
}

function renderIdleClosedNotice(){
  const p = state.idleClosed;
  if(!p) return '';
  const done = (p.completedExerciseIds || []).length;
  const end = new Date(p.endAt || p.closedAt);
  const when = end.toLocaleString('es', { weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' });
  const mins = p.startedAt && p.endAt ? Math.max(1, Math.round((p.endAt - p.startedAt)/60000)) : null;
  const detail = done
    ? `Llevabas ${done} de ${(p.routine||[]).length} ejercicios${mins ? ` en ${mins} min` : ''}, con la última actividad el ${when}. ¿Quieres guardarla en tu historial o borrarla?`
    : `No alcanzaste a marcar ningún ejercicio (última actividad: ${when}), así que no hay nada que guardar.`;
  return `
    <div class="card" style="border-color:var(--accent);">
      <div class="eyebrow" style="margin-bottom:6px;">⏹ Tu última rutina se cerró por inactividad</div>
      <p style="color:var(--chalk-dim);font-size:13px;margin:0 0 14px;">Pasaron 45 minutos sin actividad. ${detail}</p>
      ${done ? `
      <div style="display:flex;gap:8px;">
        <button class="btn-primary" style="flex:1;" onclick="saveIdleClosedWorkout()">Guardar</button>
        <button class="btn-ghost" style="flex:1;color:var(--bad);border-color:var(--bad);" onclick="discardIdleClosedWorkout()">Borrar</button>
      </div>` : `<button class="btn-ghost btn-block" onclick="discardIdleClosedWorkout()">Entendido</button>`}
    </div>`;
}

function renderWorkout(){
  const completed = state.completedExerciseIds.length;
  const allDone = completed === state.routine.length;
  const items = state.routine.map((ex, index)=>{
    const done = state.completedExerciseIds.includes(ex.id);
    return `
      <div class="checklist-item ${done?'complete':''}">
        <button class="check-toggle" onclick="toggleExercise('${ex.id}')" aria-label="${done ? 'Desmarcar' : 'Marcar'} ${ex.name}" aria-pressed="${done}">
          <span class="checkmark" aria-hidden="true">${done ? '✓' : ''}</span>
        </button>
        <button class="checklist-thumb" onclick="openExerciseImages('${ex.id}')" aria-label="Ver imágenes de ${ex.name}">
          ${renderExerciseThumbnail(ex)}
          <span class="expand-icon" aria-hidden="true">⤢</span>
        </button>
        <span class="checklist-copy">
          <span class="checklist-title">${index + 1}. ${ex.name}</span>
          <span class="checklist-meta">${ex.group} · ${ex.sets} × ${displayReps(ex)}${ex.weightKg != null ? ' · ' + formatWeight(ex.weightKg) : ''}</span>
          <span class="checklist-cue">${ex.desc}</span>
          <span class="checklist-actions">
            <span class="mini-control">Series <button class="stepper" onclick="adjustSets(${index},-1)">−</button><b>${ex.sets}</b><button class="stepper" onclick="adjustSets(${index},1)">+</button></span>
            ${/seg|min/.test(ex.reps) ? '' : `<span class="mini-control">Reps <button class="stepper" onclick="adjustReps(${index},-1)">−</button><b>${displayReps(ex)}</b><button class="stepper" onclick="adjustReps(${index},1)">+</button></span>`}
            ${ex.weightKg != null ? `<span class="mini-control">Peso <button class="stepper" onclick="adjustWeight(${index},-1)">−</button><b>${formatWeight(ex.weightKg)}</b><button class="stepper" onclick="adjustWeight(${index},1)">+</button></span>` : ''}
            <button class="btn-ghost swap-button" onclick="swapExercise(${index})">↔ Cambiar</button>
          </span>
        </span>
      </div>`;
  }).join('');
  return `
    <header>
      <div class="eyebrow">Entrenamiento</div>
      <h1>Tu rutina</h1>
      <div class="sub">${completed} de ${state.routine.length} ejercicios completados</div>
      <div class="sub" style="margin-top:5px;color:var(--accent);font-weight:700;">⏱ Tiempo total: ${fmt(workoutElapsed())}</div>
    </header>
    ${renderIdlePauseBanner()}
    ${state.workoutRecovered ? `<div class="card" style="border-color:var(--good);padding:11px 13px;"><p style="margin:0;font-size:12.5px;color:var(--chalk-dim);">✓ Recuperamos tu rutina en curso desde este teléfono.</p></div>` : ''}
    <div class="checklist-progress"><span style="width:${Math.round((completed/state.routine.length)*100)}%"></span></div>
    <div class="checklist">${items}</div>
    <div class="rest-control">
      <div><b>Descanso opcional</b><span>${state.restSecondsLeft ? fmt(state.restSecondsLeft) : 'Inicia 15 segundos cuando lo necesites'}</span></div>
      <button class="btn-ghost rest-button" onclick="startRest()">${state.restSecondsLeft ? 'Reiniciar' : '15 s'}</button>
    </div>
    ${completed
      ? `<button class="btn-primary btn-block finish-workout" onclick="finishWorkout()">${allDone ? 'Terminar entrenamiento' : 'Terminar con los ejercicios marcados'}</button>`
      : renderEndWithoutExercises()}
    ${renderExerciseModal()}
  `;
}

function renderExerciseModal(){
  const ex = state.routine.find(item => item.id === state.expandedExerciseId);
  if(!ex) return '';
  return `
    <div class="exercise-modal" role="dialog" aria-modal="true" aria-label="Imágenes de ${ex.name}">
      <div class="exercise-modal-card">
        <div class="exercise-modal-head">
          <div><div class="eyebrow">Técnica</div><h2>${ex.name}</h2></div>
          <button class="modal-close" onclick="closeExerciseImages()" aria-label="Cerrar imágenes">×</button>
        </div>
        ${renderIllustration(ex)}
        <p>${ex.desc}</p>
      </div>
    </div>`;
}

function renderRest(){
  const nextEntry = state.step < state.plan.length-1 ? state.plan[state.step+1] : null;
  if(state.paused){
    return `
      <header><div class="eyebrow">Entrenamiento</div><h1>Descanso</h1></header>
      ${renderProgress()}
      ${renderPauseOverlay()}
    `;
  }
  return `
    <header><div class="eyebrow">Entrenamiento</div><h1>Descanso</h1></header>
    ${renderProgress()}
    <div class="card rest-screen">
      <div class="big">${fmt(state.secondsLeft<0?0:state.secondsLeft)}</div>
      ${nextEntry
        ? `<div class="next-label">Sigue · Serie ${nextEntry.setNumber} de ${nextEntry.totalSets}</div><div class="next-name">${nextEntry.exercise.name}</div>`
        : `<div class="next-label">Última estación completada</div>`}
      <div style="display:flex;gap:8px;margin-top:14px;">
        <button class="btn-ghost" style="flex:1;" onclick="pauseWorkout()">⏸ Pausar</button>
        <button class="btn-ghost" style="flex:1;" onclick="skipStep()">Saltar descanso</button>
      </div>
      ${renderEndEarlyControl()}
    </div>
  `;
}

function renderDone(){
  const s = state.lastSession;
  const groupsWorked = s ? (s.groups||[]) : [...new Set(state.routine.map(e=>e.group))];
  // Siempre damos tres opciones: primero las zonas trabajadas y luego estiramientos generales
  // que no repiten una zona ya sugerida.
  const stretchGroups = [...new Set([...groupsWorked.filter(g=>STRETCHES[g]), 'piernas','espalda','hombros','core','pecho','brazos','cardio'])].slice(0,3);
  const stretchItems = stretchGroups.map(g=>`
    <div class="stretch-card"><img src="${stretchImageUrl(g)}" alt="Estiramiento de ${g}" loading="lazy"><span><b style="text-transform:capitalize">${g}</b><br><span class="tag">${STRETCHES[g]}</span></span></div>
  `).join('');
  const calories = s ? s.calories : null;
  const cardioOnly = !!(s && s.cardioOnly);
  // Sin fuerza solo hay algo que mandar a Salud si el cardio fue sin reloj.
  const canLogHealth = !cardioOnly || !!GymCardio.healthPayload(s.cardio);
  const caloriesCard = cardioOnly ? '' : calories != null
    ? `<div class="card" style="text-align:center;">
        <div class="eyebrow" style="margin-bottom:4px;">Estimado</div>
        <div style="font-size:32px;font-weight:800;color:var(--accent);">🔥 ${calories} kcal</div>
        <p style="color:var(--chalk-dim);font-size:11.5px;margin-top:4px;">Estimación aproximada (MET estándar × tu peso × duración real). Toca "Registrar en Apple Health" para afinarla con tu frecuencia cardíaca real si usaste Apple Watch.</p>
      </div>`
    : `<div class="card" style="text-align:center;">
        <p style="color:var(--chalk-dim);font-size:13px;margin:0 0 10px;">Agrega tu peso en Ajustes para ver las calorías estimadas de esta rutina.</p>
        <button class="btn-ghost btn-block" onclick="goTab('ajustes')">⚙️ Ir a Ajustes</button>
      </div>`;
  const completedNum = s ? s.stationsCompleted : state.routine.length;
  const plannedNum = s ? s.stationsPlanned : state.routine.length;
  const earlyNote = s && s.finishedEarly
    ? `<p style="color:var(--accent);font-size:12.5px;margin-top:4px;">Terminaste antes de tiempo — se guardó lo que alcanzaste a hacer.</p>`
    : '';
  // Nota: no se condiciona a CloudSync.connected porque cualquier fallo de reconexión (real o
  // por timeout del modo silencioso) ya lo pone en false — si dependiera de "connected", esta
  // nota nunca se mostraría justo quando más hace falta avisar.
  const cloudSyncNote = (typeof CloudSync !== 'undefined' && state.syncStatus === 'error')
    ? `<div class="card" style="border-color:var(--bad);padding:12px 14px;">
        <p style="font-size:12.5px;color:var(--chalk-dim);margin:0 0 8px;">⚠️ No se pudo subir tu rutina a la nube — tu rutina está guardada en este teléfono, pero todavía no en la nube.</p>
        <button class="btn-ghost btn-block" onclick="goTab('nube')">☁️ Toca para reconectar</button>
      </div>`
    : '';
  const weightedIds = s ? Object.keys(s.exerciseWeights||{}) : [];
  const feedbackCard = weightedIds.length ? `
    <div class="card">
      <div class="eyebrow" style="margin-bottom:8px;">¿Cómo se sintió el peso?</div>
      ${weightedIds.map(id=>{
        const exInfo = EXERCISES.find(e=>e.id===id);
        const name = exInfo ? exInfo.name : id;
        const current = (s.exerciseFeedback && s.exerciseFeedback[id]) || null;
        const opts = FEEDBACK_OPTIONS.map(f=>`
          <button class="stepper" style="width:auto;padding:6px 10px;${current===f.id?'border-color:var(--accent);color:var(--accent);':''}" onclick="saveExerciseFeedback('${id}','${f.id}')">${f.icon} ${f.label}</button>
        `).join('');
        return `<div class="ex-row" style="flex-direction:column;align-items:flex-start;gap:8px;">
          <span>${name} <span class="tag">${formatWeight(s.exerciseWeights[id])}</span></span>
          <div style="display:flex;gap:6px;">${opts}</div>
        </div>`;
      }).join('')}
    </div>` : '';
  return `
    <header><div class="eyebrow">¡Terminaste!</div><h1>Buen trabajo 💪</h1></header>
    ${cardioOnly ? `<div class="card"><p style="font-size:13px;color:var(--chalk-dim);margin:0;">Hoy no marcaste ejercicios de fuerza: se guardó solo el cardio.</p></div>` : `
    <div class="card done-screen">
      <div class="big-num">${completedNum}/${plannedNum}</div>
      <p>Estaciones completadas y guardadas en tu historial.</p>
      ${earlyNote}
    </div>`}
    ${cloudSyncNote}
    ${caloriesCard}
    ${renderCardioSummary(s && s.cardio)}
    <div class="card">
      <div class="eyebrow" style="margin-bottom:8px;">Estiramientos sugeridos</div>
      ${stretchItems}
    </div>
    ${feedbackCard}
    ${canLogHealth ? `<button class="btn-ghost btn-block" onclick="openHealthLogShortcut()">🍎 Registrar en Apple Health</button>` : ''}
    ${state.healthLogStatus==='ok' ? '<p style="text-align:center;font-size:13px;margin-top:8px;color:var(--good);">✅ Enviado a Shortcuts</p>' : ''}
    ${state.healthLogStatus==='error' ? '<p style="text-align:center;font-size:13px;margin-top:8px;color:var(--bad);">⚠️ El Shortcut se canceló o falló antes de terminar. Tu rutina sigue guardada aquí — puedes intentar registrarla de nuevo.</p>' : ''}
    <div style="height:10px;"></div>
    <button class="btn-primary btn-block" onclick="newRoutine()">Nueva rutina</button>
  `;
}

const DASHBOARD_STALE_DAYS = 6; // días sin trabajar un grupo para marcarlo en alerta

function formatVolume(kg){
  const unit = getWeightUnit();
  const v = unit === 'lb' ? kgToLb(kg) : kg;
  return `${Math.round(v).toLocaleString('es')} ${unit}`;
}
function formatVolumeShort(kg){
  const unit = getWeightUnit();
  const v = unit === 'lb' ? kgToLb(kg) : kg;
  return v >= 10000 ? `${(v/1000).toFixed(0)}k` : v >= 1000 ? `${(v/1000).toFixed(1).replace('.0','')}k` : `${Math.round(v)}`;
}
function shortDate(iso){
  const d = new Date(typeof iso === 'number' ? iso : iso + (String(iso).length === 10 ? 'T12:00:00' : ''));
  return d.toLocaleDateString('es', { day:'numeric', month:'short' }).replace('.', '');
}
// Toque en una barra/punto: muestra su detalle en la línea de la tarjeta (en iOS no hay hover).
function dashTip(el){
  const box = document.getElementById(el.getAttribute('data-target'));
  if(box) box.textContent = el.getAttribute('data-tip');
  el.parentNode.querySelectorAll('.dash-mark').forEach(m=>m.classList.toggle('sel', m === el));
}
function dashCard(title, body, sub){
  return `<div class="card dash-card">
    <div class="eyebrow" style="margin-bottom:${sub?'2':'10'}px;">${title}</div>
    ${sub ? `<div class="dash-sub">${sub}</div>` : ''}
    ${body}
  </div>`;
}
function weeklyChart(weeks){
  const W = 320, H = 120, padB = 18, gap = 4;
  const max = Math.max(1, ...weeks.map(w=>w.volume));
  const bw = (W - gap*(weeks.length-1)) / weeks.length;
  const bars = weeks.map((w,i)=>{
    const h = w.volume ? Math.max(3, Math.round((w.volume/max)*(H-padB-14))) : 0;
    const x = i*(bw+gap), y = H - padB - h;
    const tip = `Semana del ${shortDate(w.start)}: ${w.sessions} ${w.sessions===1?'sesión':'sesiones'} · ${w.sets} series · ${formatVolume(w.volume)}`;
    const isLast = i === weeks.length-1;
    return `<g class="dash-mark${isLast?' sel':''}" data-target="tip-weekly" data-tip="${tip}" onclick="dashTip(this)">
      <rect x="${x}" y="0" width="${bw}" height="${H-padB}" fill="transparent"/>
      ${h ? `<rect class="bar" x="${x}" y="${y}" width="${bw}" height="${h}" rx="3"/>` : `<rect class="bar-empty" x="${x}" y="${H-padB-2}" width="${bw}" height="2" rx="1"/>`}
      ${(i % 3 === 2 || isLast) ? `<text x="${x+bw/2}" y="${H-4}" text-anchor="middle" class="axis">${shortDate(w.start)}</text>` : ''}
    </g>`;
  }).join('');
  const last = weeks[weeks.length-1];
  return `<svg viewBox="0 0 ${W} ${H}" class="dash-svg" role="img" aria-label="Volumen por semana, últimas 12 semanas">
      <line x1="0" x2="${W}" y1="${H-padB}" y2="${H-padB}" class="baseline"/>${bars}</svg>
    <div class="dash-tip" id="tip-weekly">Esta semana: ${last.sessions} ${last.sessions===1?'sesión':'sesiones'} · ${last.sets} series · ${formatVolume(last.volume)}</div>`;
}
function sparkline(points){
  if(points.length < 2) return '';
  const W = 64, H = 22;
  const ts = points.map(p=>p.t), ks = points.map(p=>p.kg);
  const t0 = Math.min(...ts), t1 = Math.max(...ts), k0 = Math.min(...ks), k1 = Math.max(...ks);
  const xy = points.map(p=>[ t1===t0 ? W/2 : 2 + (p.t-t0)/(t1-t0)*(W-4), k1===k0 ? H/2 : H-3 - (p.kg-k0)/(k1-k0)*(H-6) ]);
  const last = xy[xy.length-1];
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="spark" aria-hidden="true">
    <polyline points="${xy.map(p=>p.map(n=>n.toFixed(1)).join(',')).join(' ')}"/>
    <circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="2.5"/></svg>`;
}
function bucketRows(buckets, maxVol){
  return buckets.map(b=>{
    if(!b.n) return `<div class="bucket"><div class="bucket-head"><span>${b.label}</span><span class="dim">sin sesiones</span></div></div>`;
    const pct = Math.round((b.avgVolume / maxVol) * 100);
    return `<div class="bucket">
      <div class="bucket-head"><span>${b.label}</span><span class="dim">${b.n} ${b.n===1?'sesión':'sesiones'}</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
      <div class="bucket-meta">${formatVolume(b.avgVolume)} de media · ${b.avgSets} series${b.avgMinutes!=null?` · ${b.avgMinutes} min`:''}${b.hardShare!=null?` · ${b.hardShare}% “muy duro”`:''}</div>
    </div>`;
  }).join('');
}
function healthCard(a, d){
  const h = a.health;
  const total = a.totals.sessions;
  const intro = `<p class="dash-note">${h.coverage} de ${total} sesiones de este periodo tienen sueño o FC de ese día.
    ${h.coverage < 6 ? 'Se irá llenando: desde ahora cada sesión guarda cómo llegaste.' : ''}</p>`;
  if(!h.coverage){
    return dashCard('Sueño y FC vs. entrenamiento', intro + `<p class="dash-note">Sincroniza Salud antes de entrenar (botón del check-in) para empezar a ver esta comparación.</p>`);
  }
  const all = h.sleep.concat(h.hr.buckets).filter(b=>b.n);
  const maxVol = Math.max(1, ...all.map(b=>b.avgVolume||0));
  const sleepBlock = h.sleep.some(b=>b.n) ? `<div class="dash-subhead">😴 Según horas de sueño</div>${bucketRows(h.sleep, maxVol)}` : '';
  const hrBlock = h.hr.median != null ? `<div class="dash-subhead">❤️ Según FC en reposo <span class="dim">(tu media: ${Math.round(h.hr.median)} lpm)</span></div>${bucketRows(h.hr.buckets, maxVol)}` : '';
  const recent = h.recent.map(r=>`<div class="hrow">
      <span class="hdate">${shortDate(r.t)}</span>
      <span>${r.sleepHours!=null ? `😴 ${r.sleepHours.toFixed(1)}h` : '<span class="dim">😴 —</span>'}</span>
      <span>${r.restingHR!=null ? `❤️ ${Math.round(r.restingHR)}` : '<span class="dim">❤️ —</span>'}</span>
      <span class="hvol">${r.sets} series · ${formatVolumeShort(r.volume)} ${getWeightUnit()}</span>
    </div>`).join('');
  return dashCard('Sueño y FC vs. entrenamiento', intro + sleepBlock + hrBlock +
    `<div class="dash-subhead">Últimas sesiones con datos</div>${recent}`);
}
function habitsCard(a){
  const hb = a.habits;
  const fb = hb.feedback, n = hb.feedbackRated;
  const seg = (k, cls, label)=> fb[k] ? `<div class="fb-seg ${cls}" style="flex:${fb[k]}" title="${label}: ${fb[k]}"></div>` : '';
  const fbBar = n ? `<div class="fb-bar">${seg('facil','fb-easy','Fácil')}${seg('normal','fb-ok','Bien')}${seg('duro','fb-hard','Muy duro')}</div>
      <div class="fb-legend"><span><i class="fb-easy"></i>Fácil ${fb.facil}</span><span><i class="fb-ok"></i>Bien ${fb.normal}</span><span><i class="fb-hard"></i>Muy duro ${fb.duro}</span></div>
      <p class="dash-note">${fb.facil ? `Marcar “Fácil” al completar todas las series sube el peso la próxima vez.` : `Nunca marcaste “Fácil”: si un ejercicio te sobra, márcalo y la app sube el peso.`}</p>`
    : `<p class="dash-note">Aún no calificas ejercicios en este periodo. Al terminar, marca Fácil / Bien / Muy duro: eso ajusta el peso de la próxima vez.</p>`;
  const tiles = `<div class="mini-grid">
    <div class="mini"><div class="num">${hb.setsCompletion!=null?hb.setsCompletion+'%':'—'}</div><div class="lbl">Series hechas vs. planeadas</div></div>
    <div class="mini"><div class="num">${hb.finishedEarly}/${hb.strengthSessions}</div><div class="lbl">Rutinas terminadas antes</div></div>
    <div class="mini"><div class="num">${hb.trainedDays}</div><div class="lbl">Días entrenados</div></div>
    <div class="mini"><div class="num">${hb.kcalAvg!=null?hb.kcalAvg:'—'}</div><div class="lbl">kcal por sesión</div></div>
    <div class="mini"><div class="num">${hb.cardioSessions}</div><div class="lbl">Sesiones con cardio</div></div>
    <div class="mini"><div class="num">${hb.cardioMinutes!=null?hb.cardioMinutes:'—'}</div><div class="lbl">Min de cardio</div></div>
  </div>`;
  return dashCard('Constancia y esfuerzo', tiles + `<div class="dash-subhead">Cómo calificas los ejercicios</div>` + fbBar);
}
function exercisesCard(a){
  if(!a.topExercises.length) return dashCard('Lo más trabajado', `<p class="dash-note">Sin ejercicios en este periodo.</p>`);
  const rows = a.topExercises.map(e=>{
    let weight = '<span class="dim">sin peso</span>', delta = '';
    if(e.lastKg != null){
      weight = formatWeight(e.lastKg);
      const diff = e.lastKg - e.firstKg;
      if(e.weights.length > 1){
        delta = Math.abs(diff) < 0.5 ? `<span class="delta flat">= desde ${shortDate(e.weights[0].t)}</span>`
          : `<span class="delta ${diff>0?'up':'down'}">${diff>0?'▲':'▼'} ${formatWeight(Math.abs(diff))}</span>`;
      }
    }
    const max = e.maxKg != null && e.maxKg - e.lastKg >= 0.5 ? ` · máx ${formatWeight(e.maxKg)}` : '';
    return `<div class="exrow">
      <div class="exmain"><div class="exname">${e.name}</div>
        <div class="exmeta">${e.sessions} ${e.sessions===1?'sesión':'sesiones'} · ${e.sets} series${max}</div></div>
      ${sparkline(e.weights)}
      <div class="exw"><div>${weight}</div>${delta}</div>
    </div>`;
  }).join('');
  return dashCard('Lo más trabajado y con qué peso', rows, 'Ordenado por series en el periodo. La línea es el peso en todo tu historial.');
}
function renderDashboard(){
  if(state.dashboardStatus !== 'ready' || !state.dashboard){
    return `
      <header><div class="eyebrow">Análisis</div><h1>Dashboard</h1></header>
      <div class="card"><p style="color:var(--chalk-dim);font-size:13px;margin:0;">📊 Calculando tu resumen...</p></div>
    `;
  }
  const d = state.dashboard;
  const w = state.dashboardWindow in d.byWindow ? state.dashboardWindow : '30';
  const a = d.byWindow[w];
  const sourceLabel = d.source === 'local+cloud' ? 'Local + nube' : 'Solo este teléfono';

  const toggle = `<div class="style-toggle dash-toggle">
      ${['7','30','90'].map(x=>`<button class="style-opt ${w===x?'active':''}" onclick="setDashboardWindow('${x}')">${x} días</button>`).join('')}
    </div>`;
  const statsCard = `
    <div class="stat-row">
      <div class="stat"><div class="num">${a.totals.sessions}</div><div class="lbl">Sesiones</div></div>
      <div class="stat"><div class="num">${a.totals.sets}</div><div class="lbl">Series</div></div>
      <div class="stat"><div class="num">${formatVolumeShort(a.totals.volume)}</div><div class="lbl">Volumen ${getWeightUnit()}</div></div>
    </div>
    <div class="stat-row">
      <div class="stat"><div class="num">${a.totals.avgMinutes ?? '—'}</div><div class="lbl">Min / sesión</div></div>
      <div class="stat"><div class="num">${d.stats.thisWeek}</div><div class="lbl">Últimos 7 días</div></div>
      <div class="stat"><div class="num">${d.stats.streak}</div><div class="lbl">Racha (días)</div></div>
    </div>`;

  const weeklyCard = dashCard('Volumen por semana', weeklyChart(a.weekly), 'Peso × series de las últimas 12 semanas. Toca una barra.');

  const gs = a.groupSets;
  const maxSets = Math.max(1, ...MUSCLE_GROUPS.map(m=>gs[m.id]||0));
  const barsHtml = MUSCLE_GROUPS.map(m=>{
    const c = gs[m.id] || 0;
    return `
      <div class="bar-row">
        <span class="bar-label">${m.icon} ${m.label}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.round((c/maxSets)*100)}%"></div></div>
        <span class="bar-count">${c}</span>
      </div>`;
  }).join('');
  const groupCard = dashCard('Series por grupo muscular', barsHtml);

  const daysSinceItems = MUSCLE_GROUPS.map(m=>{
    const days = d.daysSince[m.id];
    const flag = days != null && days >= DASHBOARD_STALE_DAYS;
    const valueText = days == null ? 'nunca' : `${flag?'⚠️ ':''}${days}d`;
    return `
      <div class="equip-item" style="${flag ? 'border-color:var(--bad);' : ''}">
        <span class="icon">${m.icon}</span><span class="label">${m.label}</span>
        <div style="font-size:15px;font-weight:800;margin-top:4px;color:${flag?'var(--bad)':'var(--accent)'};">${valueText}</div>
      </div>`;
  }).join('');
  const daysSinceCard = `
    <div class="card">
      <div class="eyebrow" style="margin-bottom:8px;">Días sin trabajar cada grupo</div>
      <div class="equip-grid" style="margin:0;">${daysSinceItems}</div>
    </div>`;

  const neglectedCard = d.neglected
    ? `<div class="card" style="border-color:var(--accent);padding:14px;">
        <p style="font-size:11.5px;letter-spacing:1px;text-transform:uppercase;color:var(--chalk-dim);margin:0 0 8px;">📊 Deberías trabajar más</p>
        <p style="font-size:17px;font-weight:800;margin:0 0 4px;">${d.neglected.labels.join(' y ')}</p>
        <p style="font-size:12.5px;color:var(--chalk-dim);margin:0;">${d.neglected.detail}</p>
      </div>`
    : '';

  return `
    <header>
      <div class="eyebrow">Análisis</div>
      <h1>Dashboard</h1>
      <div class="sub">${sourceLabel} · actualizado ${timeAgo(d.updatedAt)}</div>
    </header>
    ${toggle}
    ${statsCard}
    ${weeklyCard}
    ${healthCard(a, d)}
    ${exercisesCard(a)}
    ${habitsCard(a)}
    ${groupCard}
    ${daysSinceCard}
    ${neglectedCard}
  `;
}

function renderHistorial(){
  const history = loadHistory();
  const { totalSessions, thisWeek, streak } = computeHistoryStats(history);

  const syncMsg = {
    idle: '', syncing: '⏳ Borrando en la nube...',
    ok: '✅ Historial actualizado en la nube', error: '⚠️ No se pudo actualizar la nube, se borró solo en este teléfono'
  }[state.syncStatus] || '';

  const sessionsHtml = history.length === 0
    ? `<div class="empty-state">Aún no hay entrenamientos guardados.<br>Completa tu primera rutina para verla aquí.</div>`
    : history.map(h=>{
        const key = sessionKey(h);
        const early = h.finishedEarly ? ` · terminada antes de tiempo (${h.stationsCompleted}/${h.stationsPlanned})` : '';
        const deleteControl = state.confirmDeleteKey === key
          ? `<span class="del-confirm">
               <button class="del-yes" onclick="deleteHistorySession('${key}')">Sí, borrar</button>
               <button class="del-no" onclick="cancelDeleteSession()">Cancelar</button>
             </span>`
          : `<button class="del-btn" onclick="requestDeleteSession('${key}')" title="Borrar">🗑️</button>`;
        const healthControl = h.healthLogged
          ? `<span style="font-size:15px;" title="Ya registrado en Apple Health">✅</span>`
          : h.cardioOnly && !GymCardio.healthPayload(h.cardio)
          ? '' // solo cardio con reloj: ya está en Salud
          : `<button class="del-btn" onclick="registerHistorySessionToHealth('${key}')" title="Registrar en Apple Health">🍎</button>`;
        const weights = h.exerciseWeights || {};
        const namesWithWeight = (h.exerciseIds && h.exerciseIds.length === h.exerciseNames.length)
          ? h.exerciseNames.map((name,idx)=>{
              const w = weights[h.exerciseIds[idx]];
              return w != null ? `${name} @ ${formatWeight(w)}` : name;
            })
          : h.exerciseNames;
        return `
      <div class="session-item">
        <div class="session-item-head">
          <div class="date">${h.date}${h.calories!=null && !h.cardioOnly ? ` · 🔥 ${h.calories} kcal` : ''}${h.cardio ? ` · ${(GymCardio.type(h.cardio.type)||{icon:'🏃'}).icon} ${h.cardio.minutes!=null ? Math.round(h.cardio.minutes)+' min' : 'cardio'}` : ''}${early}</div>
          <span style="display:flex;gap:6px;align-items:center;">${healthControl}${deleteControl}</span>
        </div>
        <div class="list">${h.cardioOnly ? `Solo cardio${h.cardio ? ': ' + h.cardio.label : ''}` : namesWithWeight.join(' · ')}</div>
      </div>
    `;
      }).join('');
  const healthLogMsg = {
    idle: '', ok: '✅ Registrado en Apple Health', error: '⚠️ El Shortcut se canceló o falló — puedes intentar de nuevo'
  }[state.healthLogStatus] || '';

  return `
    <header><div class="eyebrow">Tu progreso</div><h1>Historial</h1></header>
    <div class="stat-row">
      <div class="stat"><div class="num">${totalSessions}</div><div class="lbl">Total</div></div>
      <div class="stat"><div class="num">${thisWeek}</div><div class="lbl">Esta semana</div></div>
      <div class="stat"><div class="num">${streak}</div><div class="lbl">Racha (días)</div></div>
    </div>
    <div class="card">${sessionsHtml}</div>
    ${syncMsg ? `<p style="text-align:center;font-size:12.5px;color:var(--chalk-dim);margin-top:-4px;">${syncMsg}</p>` : ''}
    ${healthLogMsg ? `<p style="text-align:center;font-size:12.5px;color:${state.healthLogStatus==='ok'?'var(--good)':'var(--bad)'};margin-top:-4px;">${healthLogMsg}</p>` : ''}
  `;
}

function renderNube(){
  const connected = typeof CloudSync !== 'undefined' && CloudSync.connected;
  const lastSync = (typeof CloudSync !== 'undefined' && CloudSync.lastSync)
    ? new Date(CloudSync.lastSync).toLocaleString('es', {dateStyle:'short', timeStyle:'short'})
    : 'Nunca';

  const statusMsg = {
    idle: '', syncing: '⏳ Sincronizando...',
    ok: '✅ Listo',
    error: connected ? '⚠️ Hubo un error, intenta de nuevo' : `⚠️ ${state.cloudConnectError || 'No se pudo conectar'}`,
  }[state.syncStatus];

  if(!connected){
    return `
      <header><div class="eyebrow">Respaldo</div><h1>Nube</h1>
      <div class="sub">Tu historial se guarda en tu propio servidor (Cloudflare)</div></header>
      <div class="card">
        <p style="color:var(--chalk-dim);font-size:13.5px;line-height:1.5;margin-bottom:14px;">
          Pega tu token personal una sola vez. Queda guardado en este teléfono; no hace falta volver a iniciar sesión.
        </p>
        <input id="cloudTokenInput" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Token"
          style="width:100%;background:var(--plate);border:1px solid var(--line);border-radius:10px;color:var(--chalk);font-size:16px;padding:12px 14px;margin-bottom:12px;">
        <button class="btn-primary btn-block" onclick="connectCloud()" ${state.syncStatus==='syncing'?'disabled':''}>Conectar</button>
        ${statusMsg?`<p style="text-align:center;font-size:13px;margin-top:10px;">${statusMsg}</p>`:''}
      </div>
    `;
  }

  return `
    <header><div class="eyebrow">Respaldo</div><h1>Nube</h1></header>
    <div class="card">
      <div class="ex-row"><span>Estado</span><span style="color:var(--good);font-weight:700;">Conectado ✓</span></div>
      <div class="ex-row"><span>Última sincronización</span><span>${lastSync}</span></div>
    </div>
    ${state.confirmSyncUpload ? `
      <div class="card" style="border-color:var(--accent);padding:13px 14px;">
        <p style="font-size:12.5px;color:var(--chalk-dim);line-height:1.45;margin:0 0 10px;">⚠️ Esta acción sube el historial de este teléfono como el respaldo más reciente. Si aún no restauraste datos previos, primero usa “Restaurar desde la nube” para mezclarlos. Las versiones anteriores se conservan en el servidor.</p>
        <div style="display:flex;gap:8px;"><button class="btn-primary" style="flex:1;padding:10px;" onclick="syncNow()">Entiendo, sincronizar</button><button class="btn-ghost" style="flex:1;padding:10px;" onclick="cancelSyncUpload()">Cancelar</button></div>
      </div>` : `<button class="btn-primary btn-block" onclick="syncNow()">Sincronizar ahora</button>`}
    <div style="height:10px;"></div>
    <button class="btn-ghost btn-block" onclick="restoreFromCloud()">Restaurar desde la nube</button>
    <div style="height:10px;"></div>
    <button class="btn-ghost btn-block" style="color:var(--bad);" onclick="disconnectCloud()">Desconectar</button>
    ${statusMsg?`<p style="text-align:center;font-size:13px;margin-top:10px;">${statusMsg}</p>`:''}
  `;
}

function renderAjustes(){
  const settings = loadSettings();
  const unit = getWeightUnit();
  const weightMsg = {
    ok: '<p style="text-align:center;font-size:13px;margin-top:10px;color:var(--good);">✅ Peso guardado</p>',
    error: '<p style="text-align:center;font-size:13px;margin-top:10px;color:var(--bad);">⚠️ Ingresa un peso válido</p>',
  }[state.weightSaveStatus] || '';
  const displayWeight = settings.weightKg
    ? (unit === 'lb' ? Math.round(kgToLb(settings.weightKg)) : settings.weightKg)
    : '';
  return `
    <header><div class="eyebrow">Ajustes</div><h1>Tu perfil</h1></header>
    <div class="card">
      <div class="eyebrow" style="margin-bottom:8px;">Unidad de peso</div>
      <div class="style-toggle" style="margin-bottom:14px;">
        <button class="style-opt ${unit==='kg'?'active':''}" onclick="setWeightUnit('kg')">Kilogramos (kg)</button>
        <button class="style-opt ${unit==='lb'?'active':''}" onclick="setWeightUnit('lb')">Libras (lb)</button>
      </div>
      <p style="color:var(--chalk-dim);font-size:12px;line-height:1.5;margin:0 0 16px;">
        Se usa en las sugerencias de peso por ejercicio, el entrenamiento y el historial. Internamente todo se guarda en kg, así que cambiar esto no borra ni duplica nada — solo cambia cómo se ve.
      </p>
      <label style="display:block;font-size:12.5px;color:var(--chalk-dim);margin-bottom:8px;">Peso corporal aproximado (${unit})</label>
      <input id="weightInput" type="number" inputmode="decimal" step="0.5"
        placeholder="${unit==='lb'?'ej. 154':'ej. 70'}" value="${displayWeight}"
        style="width:100%;background:var(--plate);border:1px solid var(--line);border-radius:10px;color:var(--chalk);font-size:16px;padding:12px 14px;margin-bottom:12px;">
      <button class="btn-primary btn-block" onclick="saveWeight()">Guardar peso</button>
      ${weightMsg}
      <p style="color:var(--chalk-dim);font-size:12px;line-height:1.5;margin:14px 0 0;">
        Se usa solo para estimar las calorías quemadas por rutina (fórmula MET estándar). No se comparte ni se sube a ningún lado excepto tu propio respaldo en la nube.
      </p>
    </div>
    <div class="card" style="padding:13px 14px;">
      <div class="eyebrow" style="margin-bottom:5px;">Ilustraciones de ejercicios</div>
      <p style="color:var(--chalk-dim);font-size:12px;line-height:1.45;margin:0;">Datos e ilustraciones por <a href="https://repdb.co" target="_blank" rel="noopener" style="color:var(--accent);">RepDB</a>.</p>
    </div>
  `;
}

/* ================= INICIO ================= */
// Red de seguridad: un error inesperado al procesar el regreso de un Shortcut
// nunca debe dejar la pantalla en blanco — siempre se intenta dibujar algo.
try{ handleShortcutCallback(); }catch(e){ console.error('handleShortcutCallback falló', e); }
render();
pullHealthFromCloud();
// Si el atajo envió los datos directo al worker pero iOS no regresó a la app, se recogen
// en cuanto el usuario vuelve a ella.
if(typeof document !== 'undefined' && document.addEventListener){
  document.addEventListener('visibilitychange', ()=>{
    if(document.visibilityState !== 'visible') return;
    pullHealthFromCloud();
    // Al volver a primer plano se evalúa el tiempo que la app estuvo dormida (no cuenta como actividad).
    if(state.screen === 'workout'){ checkInactivity(); render(); }
  });
  // Señales de actividad real: tocar, teclear o hacer scroll. Fase de captura para evaluar la
  // inactividad acumulada antes de que el click llegue a su botón.
  ['pointerdown','touchstart','keydown','wheel','scroll'].forEach(type=>{
    document.addEventListener(type, markActivity, { capture:true, passive:true });
  });
  // Safari puede restaurar la página desde la caché (bfcache) sin recargar el JS.
  window.addEventListener('pageshow', ()=>{
    if(state.screen === 'workout'){ checkInactivity(); render(); }
  });
}

/* Registrar service worker para funcionamiento offline */
if('serviceWorker' in navigator){
  window.addEventListener('load', ()=>{
    navigator.serviceWorker.register('sw.js').catch(()=>{});
  });
}
