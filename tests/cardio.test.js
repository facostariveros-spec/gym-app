const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const GymCardio = require('../cardio.js');

const exercise = {id:'squat', name:'Sentadilla', group:'piernas', sets:1, reps:'10 reps', desc:'x'};

function app(seed){
  const storage = new Map(Object.entries(seed || {})), root = {innerHTML:'', value:''};
  const nav = [];
  const context = vm.createContext({console,URLSearchParams,setTimeout,clearTimeout,
    setInterval:()=>1, clearInterval(){},
    location:{origin:'https://example.com',pathname:'/gym-app/',search:''},
    history:{replaceState(){}},navigator:{},
    window:{addEventListener(){}, location:{set href(v){ nav.push(v); }}},
    document:{getElementById:()=>root},cloudLog(){},
    localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}});
  for(const file of ['health-data.js','cardio.js','app.js']) vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),context);
  const run = code => vm.runInContext(code, context);
  return {run, storage, root, nav, state: run('state')};
}
const settings = {equipment:['bodyweight'], weightKg:80};
const history = s => JSON.parse(s.get('rutina-gym:history'));
// Arma una rutina de un ejercicio lista para empezar (como si se acabara de generar).
function withRoutine(a, plan){
  a.run(`state.routine = [${JSON.stringify(exercise)}]; state.screen = 'overview';
    state.cardioPlan = ${JSON.stringify(plan)};`);
}

test('kcal = MET × 3.5 × kg / 200 × min; sin peso o minutos inválidos no inventa nada', ()=>{
  assert.equal(GymCardio.kcal('indoor_run', 30, 80), Math.round(9 * 3.5 * 80 / 200 * 30)); // 378
  assert.equal(GymCardio.kcal('elliptical', '20,5', 70), Math.round(5 * 3.5 * 70 / 200 * 20.5));
  assert.equal(GymCardio.kcal('indoor_run', 30, null), null);
  assert.equal(GymCardio.minutes('0'), null);
  assert.equal(GymCardio.minutes('abc'), null);
  assert.equal(GymCardio.minutes(601), null);
  assert.equal(GymCardio.type('nope'), null);
});

test('solo el cardio manual viaja a Salud', ()=>{
  const manual = GymCardio.record({type:'swim', mode:'manual', when:'final'}, {minutes:25, weightKg:80});
  assert.deepEqual(GymCardio.healthPayload(manual), {cardioActivityType:'Swimming', cardioActivityCode:4, cardioMinutes:25, cardioKcal:210});
  const watch = GymCardio.record({type:'swim', mode:'watch', when:'final'}, {startedAt:0, endedAt:25*60000});
  assert.equal(watch.minutes, 25);
  assert.equal(GymCardio.healthPayload(watch), null);
});

test('cardio al principio con Watch: abre el atajo, se guarda con la sesión y no suma tiempo ni kcal', ()=>{
  const a = app({'rutina-gym:settings': JSON.stringify(settings)});
  withRoutine(a, {when:'inicio', type:'outdoor_run', mode:'watch'});
  a.run('render()');
  assert.match(a.root.innerHTML, /Empezar con el cardio/);
  a.run('beginFromOverview()');
  assert.equal(a.state.screen, 'cardio');
  assert.ok(a.storage.get('rutina-gym:active-cardio'), 'el cardio en curso sobrevive una recarga');
  a.run('startCardioOnWatch()');
  assert.match(a.nav[0], /^shortcuts:\/\/run-shortcut\?name=Rutina%20Gym%20-%20Iniciar%20Cardio&input=text&text=2$/);
  a.run('state.cardioRun.startedAt = Date.now() - 20*60000; finishCardioWatch(true)');
  assert.equal(a.nav[1], 'shortcuts://run-shortcut?name=Rutina%20Gym%20-%20Terminar%20Cardio');
  assert.equal(a.state.screen, 'workout');
  assert.equal(a.storage.get('rutina-gym:active-cardio'), undefined);
  a.run(`state.startedAt = Date.now() - 10*60000; toggleExercise('squat'); finishWorkout()`);
  const s = history(a.storage)[0];
  assert.equal(s.durationMinutes, 10, 'los 20 min de cardio no se suman a la rutina');
  assert.equal(s.cardio.mode, 'watch');
  assert.equal(s.cardio.when, 'inicio');
  assert.equal(Math.round(s.cardio.minutes), 20);
  a.run('openHealthLogShortcut()');
  const payload = JSON.parse(new URL(a.nav[2].replace('shortcuts://','https://x/')).searchParams.get('text'));
  assert.equal(payload.cardioMinutes, undefined, 'el cardio del Watch no se reenvía a Salud');
  assert.equal(payload.durationMinutes, 10);
});

test('cardio al final sin reloj: pide minutos, calcula kcal y lo envía a Salud aparte', ()=>{
  const a = app({'rutina-gym:settings': JSON.stringify(settings)});
  withRoutine(a, {when:'final', type:'indoor_bike', mode:'manual'});
  a.run(`beginFromOverview(); state.startedAt = Date.now() - 15*60000; toggleExercise('squat'); finishWorkout()`);
  assert.equal(a.state.screen, 'cardio');
  assert.ok(history(a.storage)[0], 'la rutina ya quedó guardada antes del cardio');
  a.run('render()');
  assert.match(a.root.innerHTML, /¿Cuántos minutos hiciste\?/);
  a.root.value = '';
  a.run('saveCardioManual()');
  assert.equal(a.state.screen, 'cardio', 'sin minutos no avanza');
  a.root.value = '30';
  a.run('saveCardioManual()');
  assert.equal(a.state.screen, 'done');
  const s = history(a.storage)[0];
  assert.equal(s.durationMinutes, 15);
  assert.deepEqual({...s.cardio}, {type:'indoor_bike', label:'Bicicleta estática', when:'final', mode:'manual', minutes:30, kcal:286, sentToHealth:false});
  a.run('render()');
  assert.match(a.root.innerHTML, /30 min · 286 kcal/);
  a.run('openHealthLogShortcut()');
  const payload = JSON.parse(new URL(a.nav[0].replace('shortcuts://','https://x/')).searchParams.get('text'));
  assert.equal(payload.durationMinutes, 15, 'la rutina de fuerza se registra sin el cardio');
  assert.equal(payload.cardioActivityType, 'Cycling');
  assert.equal(payload.cardioActivityCode, 3);
  assert.equal(payload.cardioMinutes, 30);
  assert.equal(payload.cardioKcal, 286);
});

test('recargar la app en medio del cardio inicial vuelve a la pantalla de cardio con la rutina', ()=>{
  const a = app({'rutina-gym:settings': JSON.stringify(settings)});
  withRoutine(a, {when:'inicio', type:'elliptical', mode:'watch'});
  a.run('beginFromOverview(); markCardioStarted()');
  const b = app(Object.fromEntries(a.storage));
  assert.equal(b.state.screen, 'cardio');
  assert.equal(b.state.routine[0].id, 'squat');
  assert.ok(b.state.cardioRun.startedAt);
  b.run('skipCardio()');
  assert.equal(b.state.screen, 'workout');
  assert.equal(b.state.cardioRecord, null);
});

test('el check-in recuerda tipo y modo, pero pregunta el momento en cada rutina', ()=>{
  const a = app({'rutina-gym:settings': JSON.stringify(settings)});
  a.run(`setCardioWhen('final'); setCardioType('swim'); setCardioMode('manual'); render()`);
  assert.match(a.root.innerHTML, /Natación/);
  const b = app(Object.fromEntries(a.storage));
  assert.deepEqual({...b.state.cardioPlan}, {when:null, type:'swim', mode:'manual'});
});

test('sin ejercicios y con cardio manual al principio: guarda solo el cardio y la fuerza queda en 0', ()=>{
  const a = app({'rutina-gym:settings': JSON.stringify(settings)});
  withRoutine(a, {when:'inicio', type:'indoor_run', mode:'manual'});
  a.run('beginFromOverview()');
  a.root.value = '20';
  a.run('saveCardioManual(); render()');
  assert.equal(a.state.screen, 'workout');
  assert.match(a.root.innerHTML, /Terminar rutina sin ejercicios/);
  a.run('requestEndEarly(); endWithoutExercises()');
  assert.equal(a.state.screen, 'done');
  const s = history(a.storage)[0];
  assert.equal(s.cardioOnly, true);
  assert.equal(s.durationMinutes, 0);
  assert.equal(s.calories, 0);
  assert.equal(s.cardio.minutes, 20);
  assert.equal(a.storage.get('rutina-gym:active-workout'), undefined);
  a.run('render()');
  assert.match(a.root.innerHTML, /se guardó solo el cardio/);
  a.run('openHealthLogShortcut()');
  const payload = JSON.parse(new URL(a.nav[0].replace('shortcuts://','https://x/')).searchParams.get('text'));
  assert.equal(payload.durationMinutes, 0, 'el atajo no registra fuerza con 0 min');
  assert.equal(payload.cardioMinutes, 20);
});

test('sin ejercicios y cardio con reloj al principio: se anota y no hay nada que enviar a Salud', ()=>{
  const a = app({'rutina-gym:settings': JSON.stringify(settings)});
  withRoutine(a, {when:'inicio', type:'swim', mode:'watch'});
  a.run('beginFromOverview(); markCardioStarted(); finishCardioWatch(false); endWithoutExercises(); render()');
  assert.equal(history(a.storage)[0].cardio.mode, 'watch');
  assert.doesNotMatch(a.root.innerHTML, /Registrar en Apple Health/);
});

test('sin ejercicios con cardio al final: pasa al cardio; si también se salta, no se guarda nada', ()=>{
  const a = app({'rutina-gym:settings': JSON.stringify(settings)});
  withRoutine(a, {when:'final', type:'elliptical', mode:'manual'});
  a.run('beginFromOverview(); endWithoutExercises()');
  assert.equal(a.state.screen, 'cardio');
  a.run('skipCardio()');
  assert.equal(a.state.screen, 'checkin');
  assert.deepEqual(history(a.storage), []);
});

test('sin ejercicios ni cardio: descarta la rutina', ()=>{
  const a = app({'rutina-gym:settings': JSON.stringify(settings)});
  withRoutine(a, {when:null, type:'indoor_run', mode:'watch'});
  a.run('beginFromOverview(); requestEndEarly(); render()');
  assert.match(a.root.innerHTML, /la rutina se descarta/);
  a.run('endWithoutExercises()');
  assert.equal(a.state.screen, 'checkin');
  assert.equal(a.storage.get('rutina-gym:history'), undefined);
  assert.equal(a.storage.get('rutina-gym:active-workout'), undefined);
});
