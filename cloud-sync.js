/* =========================================================
   RESPALDO EN LA NUBE PROPIA (worker de Cloudflare + D1)
   Reemplaza a Google Drive. Autenticación: un token personal
   que se pega una sola vez en el tab Nube y vive en localStorage.
   No hay OAuth ni popups, así que no depende de cookies de terceros
   (el ITP de Safari ya no rompe la reconexión).
   ========================================================= */

// La app se sirve desde el propio worker: la API es del mismo origen (rutas relativas, sin CORS).
const CLOUD_API = '';
const CLOUD_TOKEN_KEY = 'rutina-gym:cloud-token';
const CLOUD_LAST_SYNC_KEY = 'rutina-gym:cloud-last-sync';
const CLOUD_TIMEOUT_MS = 15000;

function cloudLog(...args){
  const t = new Date().toISOString().slice(11,23);
  console.log(`[CloudSync ${t}]`, ...args);
}

const CloudSync = {
  apiBase: CLOUD_API,
  connected: false,
  lastSync: null,

  _token(){
    try{ return localStorage.getItem(CLOUD_TOKEN_KEY) || ''; }catch(e){ return ''; }
  },

  init(onReady){
    CloudSync.connected = !!CloudSync._token();
    try{ CloudSync.lastSync = localStorage.getItem(CLOUD_LAST_SYNC_KEY); }catch(e){}
    if(onReady) onReady();
  },

  // Misma forma que la antigua DriveSync.connect(onOk, onErr): con token guardado
  // no hay nada que renovar, así que responde de inmediato (pero de forma asíncrona).
  connect(onOk, onErr){
    if(CloudSync._token()){
      CloudSync.connected = true;
      setTimeout(onOk, 0);
    } else {
      CloudSync.connected = false;
      setTimeout(()=> onErr && onErr({ error: 'no_token' }), 0);
    }
  },

  // Guarda el token solo si el worker lo acepta.
  async setToken(token){
    token = String(token || '').trim();
    if(!token) throw new Error('Pega tu token');
    const res = await CloudSync._fetch('/api/backup/history', { method: 'GET' }, token);
    if(res.status === 401) throw new Error('Token incorrecto');
    if(!res.ok) throw new Error(`El servidor respondió ${res.status}`);
    localStorage.setItem(CLOUD_TOKEN_KEY, token);
    CloudSync.connected = true;
    cloudLog('token guardado y verificado');
  },

  disconnect(){
    try{ localStorage.removeItem(CLOUD_TOKEN_KEY); }catch(e){}
    CloudSync.connected = false;
  },

  // Sin cola interna que se pueda atascar; se conserva por compatibilidad con el tab Nube.
  forceReset(){
    CloudSync.connected = !!CloudSync._token();
  },

  async _fetch(path, init, token){
    token = token || CloudSync._token();
    if(!token) throw new Error('No autenticado');
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(()=>ctrl.abort(), CLOUD_TIMEOUT_MS) : null;
    try{
      return await fetch(CloudSync.apiBase + path, {
        ...init,
        cache: 'no-store',
        signal: ctrl ? ctrl.signal : undefined,
        headers: { ...(init && init.headers), Authorization: `Bearer ${token}` },
      });
    } finally {
      if(timer) clearTimeout(timer);
    }
  },

  async _check(res){
    if(res.status === 401){
      CloudSync.connected = false;
      throw new Error('Token rechazado por el servidor');
    }
    if(!res.ok) throw new Error(`El servidor respondió ${res.status}`);
    return res;
  },

  async upload(jsonData){
    const res = await CloudSync._check(await CloudSync._fetch('/api/backup', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(jsonData),
    }));
    const data = await res.json();
    CloudSync.lastSync = new Date().toISOString();
    try{ localStorage.setItem(CLOUD_LAST_SYNC_KEY, CloudSync.lastSync); }catch(e){}
    return data;
  },

  // Devuelve el último respaldo, o null si todavía no hay ninguno.
  async download(){
    const res = await CloudSync._check(await CloudSync._fetch('/api/backup', { method: 'GET' }));
    if(res.status === 204) return null;
    return await res.json();
  },

  // Lecturas de Salud de los últimos `days` días (crudas; la app las pasa por GymHealth.parse).
  async healthHistory(days){
    const res = await CloudSync._check(await CloudSync._fetch(`/api/health/history?days=${days||120}`, { method: 'GET' }));
    const data = await res.json();
    return (data && data.readings) || [];
  },

  // Guarda en el servidor lo que devolvió el atajo de Salud (mismo JSON, sin procesar).
  async uploadHealth(raw){
    const res = await CloudSync._check(await CloudSync._fetch('/api/health', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(raw),
    }));
    return await res.json();
  },

  // { id, receivedAt, data } o null.
  async latestHealth(){
    const res = await CloudSync._check(await CloudSync._fetch('/api/health/latest', { method: 'GET' }));
    if(res.status === 204) return null;
    return await res.json();
  },
};
