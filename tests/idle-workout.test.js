const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

const MIN = 60000;
const exercise = {id:'squat', name:'Sentadilla', group:'piernas', sets:2, reps:'10 reps', desc:'x'};
const exercise2 = {id:'pushup', name:'Flexiones', group:'pecho', sets:2, reps:'10 reps', desc:'x'};

// Arranca la app con un borrador de rutina en curso cuya última actividad fue hace `idleMin` minutos.
function appWithDraft(idleMin, completed = ['squat']){
  const now = Date.now();
  const storage = new Map(), root = {innerHTML:''};
  storage.set('rutina-gym:active-workout', JSON.stringify({
    savedAt: new Date(now - idleMin*MIN).toISOString(),
    routine: [exercise, exercise2], equipment:['bodyweight'], muscleGroups:['piernas','pecho'],
    workSeconds: 40, completedExerciseIds: completed,
    exerciseLog: completed.map(id=>({id, group:'piernas', seconds:40})),
    restSecondsTotal: 0, startedAt: now - (idleMin + 30)*MIN, lastActivityAt: now - idleMin*MIN,
  }));
  const intervals = [];
  const context = vm.createContext({console,URLSearchParams,setTimeout,clearTimeout,
    setInterval:(fn)=>{ intervals.push(fn); return intervals.length; }, clearInterval(){},
    location:{origin:'https://example.com',pathname:'/gym-app/',search:''},
    history:{replaceState(){}},navigator:{},window:{addEventListener(){}},
    document:{getElementById:()=>root},cloudLog(){},
    localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}});
  for(const file of ['health-data.js','cardio.js','app.js']) vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),context);
  const state = vm.runInContext('state', context);
  return {context, storage, root, state, now};
}

test('menos de 20 min sin actividad: la rutina sigue corriendo', ()=>{
  const {state, root} = appWithDraft(5);
  assert.equal(state.screen, 'workout');
  assert.equal(state.idlePausedAt, null);
  assert.doesNotMatch(root.innerHTML, /Pausada por inactividad/);
});

test('20 min sin actividad: pausa el tiempo desde la última actividad', ()=>{
  const {state, root, context} = appWithDraft(25);
  assert.equal(state.screen, 'workout');
  assert.equal(state.idlePausedAt, state.lastActivityAt);
  assert.match(root.innerHTML, /Pausada por inactividad/);
  // el reloj queda congelado en ~30 min (los 25 de inactividad no cuentan)
  const elapsed = vm.runInContext('workoutElapsed()', context);
  assert.ok(Math.abs(elapsed - 30*60) < 2, `elapsed=${elapsed}`);
  vm.runInContext('resumeFromIdle()', context);
  assert.equal(state.idlePausedAt, null);
  assert.ok(Math.abs(vm.runInContext('workoutElapsed()', context) - 30*60) < 2);
});

test('45 min sin actividad: cierra la rutina y al reabrir pregunta guardar o borrar', ()=>{
  const {state, root, storage, now} = appWithDraft(50);
  assert.equal(state.screen, 'checkin');
  assert.equal(storage.has('rutina-gym:active-workout'), false);
  const pending = JSON.parse(storage.get('rutina-gym:idle-closed-workout'));
  assert.ok(Math.abs(pending.endAt - (now - 50*MIN)) < 1000);
  assert.match(root.innerHTML, /se cerró por inactividad/);
  assert.match(root.innerHTML, /saveIdleClosedWorkout/);
  assert.match(root.innerHTML, /discardIdleClosedWorkout/);
});

test('guardar la rutina cerrada la registra en el historial con su hora real', ()=>{
  const {state, storage, context, now} = appWithDraft(50);
  vm.runInContext('saveIdleClosedWorkout()', context);
  const history = JSON.parse(storage.get('rutina-gym:history'));
  assert.equal(history.length, 1);
  assert.deepEqual(history[0].exerciseIds, ['squat']);
  assert.equal(history[0].durationMinutes, 30);
  assert.ok(Math.abs(Date.parse(history[0].completedAt) - (now - 50*MIN)) < 1000);
  assert.equal(storage.has('rutina-gym:idle-closed-workout'), false);
  assert.equal(state.screen, 'done');
});

test('borrar la rutina cerrada no toca el historial', ()=>{
  const {state, storage, context, root} = appWithDraft(50);
  vm.runInContext('discardIdleClosedWorkout()', context);
  assert.equal(storage.has('rutina-gym:history'), false);
  assert.equal(storage.has('rutina-gym:idle-closed-workout'), false);
  assert.equal(state.idleClosed, null);
  assert.doesNotMatch(root.innerHTML, /se cerró por inactividad/);
});

test('sin ejercicios marcados solo avisa, sin opción de guardar', ()=>{
  const {root} = appWithDraft(50, []);
  assert.match(root.innerHTML, /se cerró por inactividad/);
  assert.doesNotMatch(root.innerHTML, /saveIdleClosedWorkout/);
});
