const {test} = require('node:test');
const assert = require('node:assert/strict');
const D = require('../dashboard-data.js');
const H = require('../health-data.js');

const NOW = Date.parse('2026-12-20T20:00:00Z');
const iso = (d,h)=>`2026-12-${d}T${h}:00:00.000Z`;
const history = [
  { date:'2026-12-20', completedAt: iso(20,19), exerciseIds:['a','b'], exerciseNames:['Remo (3×10 reps)','Curl (3×12 reps)'], groups:['espalda','brazos'],
    exerciseWeights:{a:20,b:10}, exerciseSetsCompleted:{a:3,b:2}, exercisePlannedSets:{a:3,b:3}, exerciseFeedback:{a:'facil',b:'duro'},
    durationMinutes:40, calories:200, finishedEarly:true, checkin:{ sleepHours:5.5, restingHR:55, level:'suave', feeling:'cansado' } },
  { date:'2026-12-17', completedAt: iso(17,18), exerciseIds:['a'], groups:['espalda'], exerciseNames:['Remo (3×10 reps)'],
    exerciseWeights:{a:17.5}, exerciseSetsCompleted:{a:3}, exercisePlannedSets:{a:3}, durationMinutes:2891, calories:100 },
  { date:'2026-12-01', completedAt: iso('01',18), exerciseIds:['a'], groups:['espalda'], exerciseWeights:{a:15}, exerciseSetsCompleted:{a:3}, exercisePlannedSets:{a:3}, durationMinutes:30,
    cardio:{ type:'indoor_run', label:'Cinta', minutes:12 } },
];
const readings = [{ receivedAt: iso(17,12), data:{ schemaVersion:2, restingHR:'45',
  sleepSamplesTSV:`${iso(17,'02')}\t${iso(17,'09')}\tCore` } }];

test('cruza sesión con lectura de Salud de esas 18 h y con el check-in guardado', ()=>{
  const a = D.analyze(history, { now: NOW, days: 30, readings, parse: H.parse, nameOf: id=>({a:'Remo'})[id]||null });
  assert.equal(a.totals.sessions, 3);
  assert.equal(a.totals.sets, 11);
  assert.equal(a.totals.volume, 80+53+45); // redondeo por sesión
  assert.equal(a.totals.avgMinutes, 35); // la sesión de 2891 min no cuenta
  assert.equal(a.health.coverage, 2);
  const [dec20, dec17] = a.health.recent;
  assert.equal(dec20.sleepHours, 5.5); assert.equal(dec20.restingHR, 55);
  assert.equal(dec17.sleepHours, 7); assert.equal(dec17.restingHR, 45);
  assert.equal(a.health.sleep[0].n, 1); // <6h
  assert.equal(a.health.sleep[2].n, 1); // ≥7h
  assert.equal(a.health.sleep[0].hardShare, 50);
});
test('progresión de peso y ejercicios más trabajados', ()=>{
  const a = D.analyze(history, { now: NOW, days: 30, nameOf: id=>({a:'Remo'})[id]||null });
  const remo = a.topExercises[0];
  assert.equal(remo.name, 'Remo'); assert.equal(remo.sets, 9);
  assert.equal(remo.firstKg, 15); assert.equal(remo.lastKg, 20); assert.equal(remo.maxKg, 20);
  assert.equal(a.topExercises[1].name, 'Curl'); // cae al nombre guardado en la sesión
});
test('hábitos: cumplimiento, dificultad, kcal y cardio', ()=>{
  const hb = D.analyze(history, { now: NOW, days: 30 }).habits;
  assert.equal(hb.setsCompletion, Math.round(11/12*100));
  assert.equal(hb.finishedEarly, 1);
  assert.deepEqual(hb.feedback, { facil:1, normal:0, duro:1 });
  assert.equal(hb.kcalAvg, 150);
  assert.equal(hb.cardioSessions, 1); assert.equal(hb.cardioMinutes, 12);
});
test('ventana de 7 días deja fuera lo viejo; semanas suman 12', ()=>{
  const a = D.analyze(history, { now: NOW, days: 7 });
  assert.equal(a.totals.sessions, 2);
  assert.equal(a.weekly.length, 12);
  assert.equal(a.weekly.reduce((s,w)=>s+w.sessions,0), 3);
});
test('una lectura hecha poco después de entrenar también vale para esa sesión', ()=>{
  const s = { completedAt: iso(16,14), exerciseIds:['a'] };
  const rs = [{ t: Date.parse(iso(16,16)), sleepHours: 6.5, restingHR: 42 }, { t: Date.parse(iso(17,2)), sleepHours: 3, restingHR: 70 }];
  assert.deepEqual(D.healthForSession(s, rs), { sleepHours: 6.5, restingHR: 42 });
});
