import {createDemoStore} from '../data/demoStore.js';
export const KEY='techstore-manager:v1';
export function decodeStore(raw, now = new Date()) {
  if(raw===null) return createDemoStore(now);
  const state=JSON.parse(raw);
  if(!state || !['products','sales','movements'].every(k=>Array.isArray(state[k]))) throw Error('Dados locais inválidos.');
  return state;
}
export function loadStore(storage, now = new Date()){return decodeStore(storage.getItem(KEY),now);}
export function saveStore(storage,state){storage.setItem(KEY,JSON.stringify(state));}
