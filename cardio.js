/* Cardio aparte de la rutina: tipos, estimación de calorías y el registro que se guarda.
   Dos modos:
   - watch: el Apple Watch registra el entrenamiento por su cuenta. La app solo lo anota como
     seguimiento; NO se envía a Salud ni se suma al tiempo/calorías de la rutina de fuerza.
   - manual: el usuario escribe los minutos; la app estima las kcal y SÍ lo envía a Salud
     como un entrenamiento aparte del tipo elegido (nadie más lo registró). */
(function(root){
  // met: Compendio de Actividades Físicas (intensidad moderada).
  // healthType: nombre del tipo en la acción "Registrar entrenamiento" de Atajos.
  // watchType: número que recibe el atajo "Rutina Gym - Iniciar Cardio" para elegir el entrenamiento.
  // healthCode: número para el atajo "Registrar Entrenamiento". Son números porque iOS 26 descarta
  // el texto de las condiciones "es" de texto generadas fuera del iPhone; las numéricas sí funcionan.
  const TYPES = [
    { id:'indoor_run',  label:'Carrera en interior',   icon:'🏃', met:9.0, healthType:'Running',   healthCode:1, watchType:'1' },
    { id:'outdoor_run', label:'Carrera al aire libre', icon:'🏃‍♂️', met:9.0, healthType:'Running',   healthCode:1, watchType:'2' },
    { id:'elliptical',  label:'Elíptica',              icon:'〰️', met:5.0, healthType:'Elliptical', healthCode:2, watchType:'3' },
    { id:'indoor_bike', label:'Bicicleta estática',    icon:'🚲', met:6.8, healthType:'Cycling',   healthCode:3, watchType:'4' },
    { id:'outdoor_bike',label:'Bicicleta al aire libre', icon:'🚴', met:7.5, healthType:'Cycling', healthCode:3, watchType:'5' },
    { id:'swim',        label:'Natación',              icon:'🏊', met:6.0, healthType:'Swimming',  healthCode:4, watchType:'6' },
  ];
  const MAX_MINUTES = 600;

  function type(id){ return TYPES.find(t => t.id === id) || null; }

  function minutes(value){
    if(typeof value === 'string') value = value.trim().replace(',', '.');
    const n = Number(value);
    if(!Number.isFinite(n) || n <= 0 || n > MAX_MINUTES) return null;
    return Math.round(n * 10) / 10;
  }

  // kcal = MET × 3.5 × peso(kg) / 200 × minutos. Sin peso no se inventa un número.
  function kcal(typeId, mins, weightKg){
    const t = type(typeId), m = minutes(mins);
    if(!t || m == null || !(weightKg > 0)) return null;
    return Math.round(t.met * 3.5 * weightKg / 200 * m);
  }

  // Registro que se guarda en la sesión (y por tanto en el respaldo del worker).
  function record(plan, opts){
    opts = opts || {};
    const t = plan && type(plan.type);
    if(!t || (plan.mode !== 'watch' && plan.mode !== 'manual')) return null;
    const out = { type: t.id, label: t.label, when: plan.when === 'final' ? 'final' : 'inicio', mode: plan.mode };
    if(plan.mode === 'manual'){
      const m = minutes(opts.minutes);
      if(m == null) return null;
      out.minutes = m;
      out.kcal = kcal(t.id, m, opts.weightKg);
      out.sentToHealth = false;
    } else {
      const hasStart = opts.startedAt != null, hasEnd = opts.endedAt != null;
      if(hasStart) out.startedAt = new Date(opts.startedAt).toISOString();
      if(hasEnd) out.endedAt = new Date(opts.endedAt).toISOString();
      if(hasStart && hasEnd){
        const m = (opts.endedAt - opts.startedAt) / 60000;
        if(m > 0) out.minutes = Math.round(m * 10) / 10;
      }
      out.source = 'apple_watch';
    }
    return out;
  }

  // Lo que se agrega al JSON del atajo "Registrar Entrenamiento". Solo el cardio manual
  // viaja a Salud; el del Watch ya está allí y duplicarlo inflaría tiempo y calorías.
  function healthPayload(rec){
    if(!rec || rec.mode !== 'manual' || !(rec.minutes > 0)) return null;
    const t = type(rec.type);
    return {
      cardioActivityType: t.healthType,
      cardioActivityCode: t.healthCode,
      cardioMinutes: rec.minutes,
      cardioKcal: rec.kcal == null ? 0 : rec.kcal,
    };
  }

  const api = { TYPES, type, minutes, kcal, record, healthPayload };
  if(typeof module !== 'undefined' && module.exports) module.exports = api;
  root.GymCardio = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
