const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
function app(payload){
  const storage = new Map(), root = {innerHTML:''};
  const query = payload ? '?'+new URLSearchParams({xcb:'health_success',result:JSON.stringify(payload)}) : '';
  const context = vm.createContext({console,URLSearchParams,setTimeout,clearTimeout,setInterval,clearInterval,
    location:{origin:'https://example.com',pathname:'/gym-app/',search:query},
    history:{replaceState(){}},navigator:{},window:{addEventListener(){}},
    document:{getElementById:()=>root},cloudLog(){},
    localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}});
  for(const file of ['health-data.js','app.js']) vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),context);
  return {context,storage,root};
}
test('callback calcula, guarda y muestra el sueño; permite volver a sincronizar',()=>{
  const now=Date.now();
  const data={schemaVersion:2,restingHR:61,sleepSamplesTSV:`${new Date(now-8*3600000).toISOString()}\t${new Date(now-3600000).toISOString()}\tCore`};
  const {storage,root}=app(data);
  assert.equal(JSON.parse(storage.get('rutina-gym:health')).sleepHours,7);
  assert.match(root.innerHTML,/7\.0h/);
  assert.match(root.innerHTML,/openHealthSyncShortcut/);
  assert.match(root.innerHTML,/icloud\.com\/shortcuts\/39741aae63a94eedae1501ccaf5903df/);
  assert.match(root.innerHTML,/Rutina Gym - Leer Salud v2/);
});
test('callback antiguo pide actualizar y no usa sus 17 horas',()=>{
  const {storage,root}=app({sleepHours:17,restingHR:61});
  assert.equal(JSON.parse(storage.get('rutina-gym:health')).sleepHours,null);
  assert.match(root.innerHTML,/Actualiza el atajo/);
  assert.doesNotMatch(root.innerHTML,/17\.0h/);
});
test('un callback vacío o con error explica qué hacer sin sobrescribir los datos previos',()=>{
  const empty = app();
  vm.runInContext(`
    location.search = '?xcb=health_success';
    handleShortcutCallback();
    render();
  `, empty.context);
  assert.match(empty.root.innerHTML,/Atajos terminó sin devolver datos/);

  const failed = app();
  vm.runInContext(`
    location.search = '?xcb=health_error&errorMessage=Permiso%20denegado';
    handleShortcutCallback();
    render();
  `, failed.context);
  assert.match(failed.root.innerHTML,/Permiso denegado/);
});
test('registro de entrenamiento entrega calorías enteras con unidad explícita al shortcut',()=>{
  const {context}=app();
  const url = vm.runInContext(`buildHealthLogUrl({
    schemaVersion:2,
    durationMinutes:54, esCardio:false, fecha:'2026-10-08',
    baselineCalories:55, activeEnergyKcal:55, energyUnit:'kcal', restingHR:62
  }, 'sesion', 'done')`, context);
  const payload = JSON.parse(new URL(url).searchParams.get('text'));
  assert.equal(payload.schemaVersion,2);
  assert.equal(payload.activeEnergyKcal,55);
  assert.equal(payload.energyUnit,'kcal');
  assert.equal(payload.baselineCalories,55);
});
test('pelota: catálogo completo, filtro de equipo e imágenes sin enlaces rotos',()=>{
  const {context}=app();
  vm.runInContext(`
    const ball = EXERCISES.filter(e=>e.equip.includes('yoga_ball'));
    if(ball.length < 11) throw Error('Catálogo incompleto');
    const onlyBall = generateRoutine(['yoga_ball'],['piernas','core'],{minExercises:6}).routine;
    if(onlyBall.length !== 6) throw Error('Rutina incompleta');
    const noBall = generateRoutine(['bodyweight'],['piernas','core'],{minExercises:6}).routine;
    if(noBall.some(e=>e.equip.includes('yoga_ball'))) throw Error('Filtro incorrecto');
    for(const ex of ball){
      if(!renderIllustration(ex).includes('<img')) throw Error('Falta ilustración');
      if(!renderExerciseThumbnail(ex).includes('<img')) throw Error('Falta miniatura');
    }
    if(!COMPLETE_GYM_EQUIPMENT.includes('yoga_ball')) throw Error('Falta equipo en preset');
  `,context);
});
test('registro kcal de punta a punta: sesión de 54 min → atajo → callback',()=>{
  const sent = app();
  sent.context.window.location = {href:''};
  vm.runInContext(`openHealthLogShortcut({date:'2026-10-08',completedAt:'2026-10-08T18:00:00.000Z',
    exerciseIds:['a'],durationMinutes:54,esCardio:false,calories:54.6})`, sent.context);
  const payload = JSON.parse(new URL(sent.context.window.location.href).searchParams.get('text'));
  assert.equal(payload.activeEnergyKcal,55);
  assert.equal(payload.baselineCalories,55);
  assert.equal(payload.energyUnit,'kcal');
  assert.equal(payload.durationMinutes,54);

  const back = (result)=>{
    const a = app();
    const s = {date:'2026-10-08',completedAt:new Date().toISOString(),exerciseIds:['a'],durationMinutes:54,calories:55};
    a.storage.set('rutina-gym:history',JSON.stringify([s]));
    const q = new URLSearchParams({xcb:'log_success',sid:s.completedAt+'|a',from:'done'});
    if(result!=null) q.set('result',result);
    a.context.location.search = '?'+q;
    vm.runInContext('handleShortcutCallback()',a.context);
    return JSON.parse(a.storage.get('rutina-gym:history'))[0];
  };
  const json = JSON.stringify({calorias:60});
  assert.equal(back(json).calories,60);
  assert.equal(back(encodeURIComponent(json)).calories,60);   // doble codificación de x-callback
  assert.equal(back(JSON.stringify(json)).calories,60);       // Texto que envuelve un Diccionario
  assert.equal(back(JSON.stringify({calorias:0.055})).calories,55); // kcal÷1000: se descarta
  assert.equal(back(JSON.stringify({calorias:230})).calories,55);   // kJ: se descarta
  const none = back(null);
  assert.equal(none.calories,55);
  assert.equal(none.healthLogged,true);
});

function appWithCloud(latest){
  const storage = new Map(), root = {innerHTML:''}, uploads = [];
  const context = vm.createContext({console,URLSearchParams,setTimeout,clearTimeout,setInterval,clearInterval,
    location:{origin:'https://example.com',pathname:'/gym-app/',search:''},
    history:{replaceState(){}},navigator:{},window:{addEventListener(){}},
    document:{getElementById:()=>root},cloudLog(){},CLOUD_WORKER_ORIGIN:'https://worker.example',
    CloudSync:{connected:true,lastSync:null,init(cb){cb&&cb();},_token:()=>'tok',
      uploadHealth:async d=>{uploads.push(d);return {ok:true};},latestHealth:async()=>latest},
    localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}});
  for(const file of ['health-data.js','app.js']) vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),context);
  return {context,storage,root,uploads};
}
test('con la nube conectada, el atajo recibe endpoint y token, y el callback se respalda en el servidor',()=>{
  const {context,uploads}=appWithCloud(null);
  const input = JSON.parse(vm.runInContext('healthShortcutInput()',context));
  assert.equal(input.endpoint,'https://worker.example/api/health');
  assert.equal(input.token,'tok');
  const now=Date.now();
  const data={schemaVersion:2,restingHR:60,sleepSamplesTSV:`${new Date(now-7*3600000).toISOString()}\t${new Date(now-3600000).toISOString()}\tCore`};
  context.location.search='?'+new URLSearchParams({xcb:'health_success',result:JSON.stringify(data)});
  vm.runInContext('handleShortcutCallback()',context);
  assert.equal(uploads.length,1);
  assert.equal(uploads[0].restingHR,60);
});
test('adopta la lectura del servidor si es más reciente y la fecha cuenta desde que llegó',async()=>{
  const now=Date.now(), receivedAt=new Date(now-2*3600000).toISOString();
  const data={schemaVersion:2,restingHR:57,sleepSamplesTSV:`${new Date(now-10*3600000).toISOString()}\t${new Date(now-3*3600000).toISOString()}\tCore`};
  const {storage,root}=appWithCloud({id:1,receivedAt,data});
  await new Promise(r=>setTimeout(r,10));
  const saved=JSON.parse(storage.get('rutina-gym:health'));
  assert.equal(saved.sleepHours,7);
  assert.equal(saved.restingHR,57);
  assert.equal(saved.syncedAt,receivedAt);
  assert.match(root.innerHTML,/7\.0h/);
});
test('sin nube, el atajo de lectura no recibe token',()=>{
  const {context}=app();
  assert.equal(vm.runInContext("typeof healthShortcutInput === 'function' ? healthShortcutInput() : 'missing'",context),'');
});
