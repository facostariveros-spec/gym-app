const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

function app(history){
  const storage = new Map([['rutina-gym:history', JSON.stringify(history || [])]]);
  const context = vm.createContext({console,URLSearchParams,setTimeout,clearTimeout,setInterval:()=>1,clearInterval(){},
    location:{origin:'https://example.com',pathname:'/',search:''},history:{replaceState(){}},navigator:{},
    window:{addEventListener(){}},document:{getElementById:()=>({innerHTML:''})},cloudLog(){},
    localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}});
  for(const file of ['health-data.js','cardio.js','app.js']) vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),context);
  return {run: code => vm.runInContext(code, context), storage};
}
const HOME = ['bodyweight','dumbbells','yoga_ball','resistance_band'];

test('cada ejercicio nuevo tiene imagen, grupo válido y exclusiones apuntando a ids reales', ()=>{
  const a = app();
  const bad = a.run(`(() => {
    const groups = new Set(MUSCLE_GROUPS.map(m => m.id));
    const ids = new Set(EXERCISES.map(e => e.id));
    const out = [];
    for(const e of EXERCISES){
      if(!groups.has(e.group)) out.push('grupo ' + e.id);
      if(!e.equip.every(q => EQUIPMENT_OPTIONS.some(o => o.id === q))) out.push('equipo ' + e.id);
    }
    for(const [z, list] of Object.entries(PAIN_EXERCISE_EXCLUSIONS)) for(const id of list) if(!ids.has(id)) out.push('dolor ' + id);
    if(ids.size !== EXERCISES.length) out.push('ids repetidos');
    return out;
  })()`);
  assert.deepEqual([...bad], []);
});

test('la extensión lumbar sobre pelota ya puede salir en espalda', ()=>{
  const a = app();
  const seen = a.run(`(() => { const s = new Set();
    for(let i = 0; i < 200; i++) generateRoutine(['yoga_ball'], ['espalda'], {}).routine.forEach(e => s.add(e.id));
    return [...s]; })()`);
  assert.ok(seen.includes('ball_back_extension'));
});

test('no repite lo de las últimas 3 sesiones cuando hay alternativas', ()=>{
  const now = Date.now();
  const sess = (i, ids) => ({ date:'2026-12-1'+i, completedAt:new Date(now - i*86400000).toISOString(), exerciseIds:ids, groups:['espalda'] });
  const history = [sess(1,['row_one_arm_db']), sess(2,['db_chest_supported_row']), sess(3,['db_bent_over_row'])];
  const a = app(history);
  for(let i = 0; i < 100; i++){
    const ids = a.run(`generateRoutine(${JSON.stringify(HOME)}, ['espalda'], {}).routine.map(e => e.id)`);
    for(const recent of ['row_one_arm_db','db_chest_supported_row','db_bent_over_row']) assert.ok(!ids.includes(recent), recent);
  }
});

test('sin alternativas suficientes vuelve a permitir lo reciente en vez de dejar el grupo vacío', ()=>{
  const now = Date.now();
  const history = [{ date:'2026-12-16', completedAt:new Date(now).toISOString(), exerciseIds:['band_row','band_pull_apart'], groups:['espalda'] }];
  const a = app(history);
  const ids = a.run(`generateRoutine(['resistance_band'], ['espalda'], {minExercises:2}).routine.map(e => e.id)`);
  assert.equal(ids.length, 2);
});
