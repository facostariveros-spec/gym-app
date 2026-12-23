/* =========================================================
   DASHBOARD: análisis puro del historial (sin DOM, testeable con node --test).
   Cruza cada sesión con el sueño y la FC en reposo de ese día, mide volumen
   (kg × series) y resume qué ejercicios se han trabajado más y con qué pesos.
   ========================================================= */
(function(root){
  const HOUR = 3600000, DAY = 24*HOUR;
  const MAX_SANE_MINUTES = 240; // hay sesiones que quedaron abiertas días: no cuentan para promedios
  const HEALTH_MATCH_HOURS = 18; // una lectura de Salud vale para la sesión si es de las 18 h previas
  const HEALTH_AFTER_HOURS = 8;  // ...o de las 8 h siguientes (la sincronizaste después de entrenar)

  function ts(s){
    const t = Date.parse(s && (s.completedAt || (s.date ? s.date + 'T12:00:00' : '')));
    return Number.isFinite(t) ? t : null;
  }
  function setsFor(s, id){
    const done = s.exerciseSetsCompleted && s.exerciseSetsCompleted[id];
    if(typeof done === 'number') return done;
    const planned = s.exercisePlannedSets && s.exercisePlannedSets[id];
    return typeof planned === 'number' ? planned : 1;
  }
  function median(xs){
    if(!xs.length) return null;
    const a = [...xs].sort((x,y)=>x-y), m = Math.floor(a.length/2);
    return a.length % 2 ? a[m] : (a[m-1]+a[m])/2;
  }
  function avg(xs){ return xs.length ? xs.reduce((a,b)=>a+b,0)/xs.length : null; }

  // Lecturas crudas del worker → [{ t, sleepHours, restingHR }], más reciente primero.
  function parseReadings(readings, parse){
    return (readings||[]).map(r=>{
      const t = Date.parse(r.receivedAt);
      if(!Number.isFinite(t)) return null;
      let p = null;
      try{ p = parse(r.data, t); }catch(e){ return null; }
      if(p.sleepHours == null && p.restingHR == null) return null;
      return { t, sleepHours: p.sleepHours, restingHR: p.restingHR };
    }).filter(Boolean).sort((a,b)=>b.t-a.t);
  }

  // Salud de la sesión: la que se guardó al entrenar (session.checkin) o, para sesiones
  // anteriores, la lectura de Salud más cercana. Sueño y FC se buscan por separado.
  function healthForSession(s, readings){
    const own = s.checkin || {};
    let sleepHours = typeof own.sleepHours === 'number' ? own.sleepHours : null;
    let restingHR = typeof own.restingHR === 'number' ? own.restingHR : null;
    const t = ts(s);
    if(t != null){
      // Primero las lecturas previas (la más cercana); si no hay, una de hasta 8 h después:
      // el sueño de esa noche y la FC en reposo del día siguen siendo los mismos.
      const near = readings.filter(r=> r.t <= t ? t - r.t <= HEALTH_MATCH_HOURS*HOUR : r.t - t <= HEALTH_AFTER_HOURS*HOUR)
        .sort((a,b)=> (a.t > t) - (b.t > t) || Math.abs(t-a.t) - Math.abs(t-b.t));
      for(const r of near){
        if(sleepHours == null && r.sleepHours != null) sleepHours = r.sleepHours;
        if(restingHR == null && r.restingHR != null) restingHR = r.restingHR;
        if(sleepHours != null && restingHR != null) break;
      }
    }
    return { sleepHours, restingHR };
  }

  function enrich(history, readings){
    return (history||[]).filter(s=>!s.cardioOnly && (s.exerciseIds||[]).length).map(s=>{
      let sets = 0, volume = 0, hard = 0, rated = 0;
      (s.exerciseIds||[]).forEach(id=>{
        const n = setsFor(s, id);
        sets += n;
        const w = s.exerciseWeights && s.exerciseWeights[id];
        if(typeof w === 'number') volume += w * n;
        const f = s.exerciseFeedback && s.exerciseFeedback[id];
        if(f){ rated++; if(f === 'duro') hard++; }
      });
      const minutes = typeof s.durationMinutes === 'number' && s.durationMinutes > 0 && s.durationMinutes <= MAX_SANE_MINUTES ? s.durationMinutes : null;
      const h = healthForSession(s, readings);
      return { t: ts(s), date: s.date, groups: s.groups || [], sets, volume: Math.round(volume),
        minutes, hardShare: rated ? hard/rated : null, level: s.checkin && s.checkin.level || null,
        sleepHours: h.sleepHours, restingHR: h.restingHR };
    }).filter(e=>e.t != null).sort((a,b)=>b.t-a.t);
  }

  function bucketSummary(label, rows){
    return {
      label, n: rows.length,
      avgVolume: rows.length ? Math.round(avg(rows.map(r=>r.volume))) : null,
      avgSets: rows.length ? Math.round(avg(rows.map(r=>r.sets))*10)/10 : null,
      avgMinutes: (m=>m==null?null:Math.round(m))(avg(rows.map(r=>r.minutes).filter(m=>m!=null))),
      hardShare: (h=>h==null?null:Math.round(h*100))(avg(rows.map(r=>r.hardShare).filter(x=>x!=null))),
    };
  }
  function sleepBuckets(rows){
    const w = rows.filter(r=>r.sleepHours != null);
    return [
      bucketSummary('Menos de 6 h', w.filter(r=>r.sleepHours < 6)),
      bucketSummary('6 a 7 h', w.filter(r=>r.sleepHours >= 6 && r.sleepHours < 7)),
      bucketSummary('7 h o más', w.filter(r=>r.sleepHours >= 7)),
    ];
  }
  // La FC en reposo se compara contra tu propia mediana: subir 3+ lpm sobre ella suele ser cansancio.
  function hrBuckets(rows){
    const w = rows.filter(r=>r.restingHR != null);
    const med = median(w.map(r=>r.restingHR));
    if(med == null) return { median: null, buckets: [] };
    return { median: med, buckets: [
      bucketSummary(`En tu media o debajo (≤ ${Math.round(med+2)} lpm)`, w.filter(r=>r.restingHR < med+3)),
      bucketSummary(`Elevada (≥ ${Math.round(med+3)} lpm)`, w.filter(r=>r.restingHR >= med+3)),
    ]};
  }

  // Semanas (lunes a domingo) hacia atrás desde la actual.
  function weekly(rows, weeks, now){
    const d = new Date(now); d.setHours(0,0,0,0);
    d.setDate(d.getDate() - ((d.getDay()+6)%7)); // lunes
    const out = [];
    for(let i=weeks-1;i>=0;i--){
      const start = new Date(d); start.setDate(d.getDate() - 7*i);
      const end = new Date(start); end.setDate(start.getDate()+7);
      const inWeek = rows.filter(r=>r.t >= start.getTime() && r.t < end.getTime());
      out.push({ start: start.toISOString().slice(0,10), sessions: inWeek.length,
        sets: inWeek.reduce((a,r)=>a+r.sets,0), volume: inWeek.reduce((a,r)=>a+r.volume,0) });
    }
    return out;
  }

  // Ejercicios más trabajados en la ventana, con su evolución de peso (en todo el historial).
  function topExercises(history, cutoff, nameOf, limit){
    const all = {};
    [...(history||[])].sort((a,b)=>(ts(a)||0)-(ts(b)||0)).forEach(s=>{
      const t = ts(s); if(t == null) return;
      (s.exerciseIds||[]).forEach((id,i)=>{
        const e = all[id] || (all[id] = { id, name: null, sessions: 0, sets: 0, weights: [], group: null });
        if(!e.name){
          const fromSession = (s.exerciseNames||[])[i];
          e.name = nameOf(id) || (fromSession ? fromSession.replace(/\s*\(.*\)$/,'') : id);
        }
        const w = s.exerciseWeights && s.exerciseWeights[id];
        if(typeof w === 'number') e.weights.push({ t, kg: w });
        if(t >= cutoff){ e.sessions++; e.sets += setsFor(s, id); }
      });
    });
    return Object.values(all).filter(e=>e.sessions > 0).map(e=>{
      const kgs = e.weights.map(w=>w.kg);
      return { ...e,
        lastKg: kgs.length ? kgs[kgs.length-1] : null,
        firstKg: kgs.length ? kgs[0] : null,
        maxKg: kgs.length ? Math.max(...kgs) : null };
    }).sort((a,b)=> b.sets - a.sets || b.sessions - a.sessions).slice(0, limit);
  }

  function groupSets(rowsHistory, cutoff, groupIds, groupOf){
    const out = Object.fromEntries(groupIds.map(g=>[g,0]));
    (rowsHistory||[]).forEach(s=>{
      const t = ts(s); if(t == null || t < cutoff) return;
      (s.exerciseIds||[]).forEach(id=>{
        const g = groupOf(id); if(g && g in out) out[g] += setsFor(s, id);
      });
    });
    return out;
  }

  // Cumplimiento del plan, dificultad que marcas, energía y cardio dentro de la ventana.
  function habits(history, cutoff){
    const inW = (history||[]).filter(s=>{ const t = ts(s); return t != null && t >= cutoff; });
    const strength = inW.filter(s=>!s.cardioOnly && (s.exerciseIds||[]).length);
    let done = 0, planned = 0;
    const feedback = { facil: 0, normal: 0, duro: 0 };
    strength.forEach(s=>{
      (s.exerciseIds||[]).forEach(id=>{
        const p = s.exercisePlannedSets && s.exercisePlannedSets[id];
        if(typeof p === 'number' && p > 0){ planned += p; done += Math.min(p, setsFor(s, id)); }
        const f = s.exerciseFeedback && s.exerciseFeedback[id];
        if(f in feedback) feedback[f]++;
      });
    });
    const kcal = strength.map(s=>s.calories).filter(c=>typeof c === 'number' && c > 0);
    const cardio = inW.map(s=>s.cardio).filter(Boolean);
    const cardioMin = cardio.map(c=>c.minutes).filter(m=>typeof m === 'number' && m > 0);
    const trainedDays = new Set(inW.map(s=>s.date)).size;
    return {
      setsCompletion: planned ? Math.round(done/planned*100) : null,
      finishedEarly: strength.filter(s=>s.finishedEarly).length,
      strengthSessions: strength.length,
      trainedDays,
      feedback,
      feedbackRated: feedback.facil + feedback.normal + feedback.duro,
      kcalTotal: kcal.length ? Math.round(kcal.reduce((a,b)=>a+b,0)) : null,
      kcalAvg: kcal.length ? Math.round(avg(kcal)) : null,
      cardioSessions: cardio.length,
      cardioMinutes: cardioMin.length ? Math.round(cardioMin.reduce((a,b)=>a+b,0)) : null,
      cardioTypes: [...new Set(cardio.map(c=>c.label || c.type).filter(Boolean))],
    };
  }

  // opts: { readings, parse, now, days, nameOf(id), groupOf(id), groupIds }
  function analyze(history, opts){
    const now = opts.now || Date.now();
    const days = opts.days || 30;
    const cutoff = now - days*DAY;
    const readings = parseReadings(opts.readings, opts.parse || (()=>({})));
    const rows = enrich(history, readings);
    const inWindow = rows.filter(r=>r.t >= cutoff);
    const withHealth = inWindow.filter(r=>r.sleepHours != null || r.restingHR != null);
    return {
      days,
      totals: {
        sessions: inWindow.length,
        sets: inWindow.reduce((a,r)=>a+r.sets,0),
        volume: inWindow.reduce((a,r)=>a+r.volume,0),
        avgMinutes: (m=>m==null?null:Math.round(m))(avg(inWindow.map(r=>r.minutes).filter(m=>m!=null))),
      },
      weekly: weekly(rows, 12, now),
      health: {
        coverage: withHealth.length,
        recent: withHealth.slice(0, 8),
        sleep: sleepBuckets(inWindow),
        hr: hrBuckets(inWindow),
      },
      habits: habits(history, cutoff),
      topExercises: topExercises(history, cutoff, opts.nameOf || (()=>null), 8),
      groupSets: opts.groupIds ? groupSets(history, cutoff, opts.groupIds, opts.groupOf || (()=>null)) : {},
    };
  }

  const api = { analyze, parseReadings, healthForSession, enrich, MAX_SANE_MINUTES };
  if(typeof module !== 'undefined' && module.exports) module.exports = api;
  root.GymDashboard = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
