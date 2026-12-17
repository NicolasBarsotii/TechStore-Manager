import {changeProduct} from './products.js';
import {registerSale} from './sales.js';
import {registerMovement} from './inventory.js';
export function changeStore(state, action) {
  if (action.type === 'sale') return registerSale(state, action);
  return action.type === 'stock' ? registerMovement(state, action) : changeProduct(state, action);
}
// Storage failure must prevent publishing the next state to consumers.
export function commitStore(storage, state, action, save) {
  const next = changeStore(state, action);
  try { save(storage, next); } catch { throw Error('Não foi possível salvar os dados no navegador. Nenhuma alteração foi aplicada.'); }
  return next;
}
