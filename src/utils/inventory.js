import {isLowStock} from './products.js';

export const movementLabels = {in: 'Entrada', out: 'Saída'};
export const movementReasons = {
  in: ['Compra de mercadorias', 'Devolução', 'Ajuste de estoque', 'Outro'],
  out: ['Avaria ou perda', 'Devolução ao fornecedor', 'Ajuste de estoque', 'Outro'],
};
export const MAX_STOCK = 999999999;

// Returns one new state: the quantity and its audit entry are never saved separately.
export function registerMovement(state, action) {
  const {productId, direction, reason, note = '', quantity: raw} = action.values ?? {};
  const product = state.products.find(p => p.id === productId);
  if (!product) throw Error('Selecione um produto válido.');
  if (!Object.hasOwn(movementLabels, direction)) throw Error('Tipo de movimentação inválido.');
  if (!movementReasons[direction].includes(reason)) throw Error('Selecione um motivo válido.');
  if (!['number', 'string'].includes(typeof raw) || String(raw).trim() === '') throw Error('Informe a quantidade.');
  const quantity = Number(raw);
  if (!Number.isSafeInteger(quantity) || quantity <= 0 || quantity > MAX_STOCK) throw Error('Informe uma quantidade inteira e positiva.');
  if (typeof note !== 'string' || note.trim().length > 300) throw Error('A observação deve ter até 300 caracteres.');
  if (typeof action.newId !== 'string' || !action.newId.trim() || state.movements.some(m => m.id === action.newId)) throw Error('Identificador de movimentação inválido ou duplicado.');
  if (typeof action.date !== 'string' || !Number.isFinite(Date.parse(action.date))) throw Error('Data de movimentação inválida.');
  const before = product.quantity;
  if (!Number.isSafeInteger(before) || before < 0 || before > MAX_STOCK) throw Error('Saldo de estoque inválido.');
  if (direction === 'out' && quantity > before) throw Error(`Estoque insuficiente. Disponível: ${before} un.`);
  const after = before + (direction === 'in' ? quantity : -quantity);
  if (after > MAX_STOCK) throw Error('O saldo ultrapassa o limite permitido.');
  const movement = {id: action.newId, productId, productCode: product.code, productName: product.name,
    direction, quantity, before, after, reason, note: note.trim(), date: new Date(action.date).toISOString()};
  return {...state, products: state.products.map(p => p.id === productId ? {...p, quantity: after} : p), movements: [...state.movements, movement]};
}

export function inventorySummary(products) {
  return {units: products.reduce((sum, p) => sum + p.quantity, 0), low: products.filter(isLowStock).length,
    empty: products.filter(p => p.quantity === 0).length, products: products.length};
}

// Calendar dates use the browser's local timezone, not the UTC date of the timestamp.
export function localDateKey(value) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return '';
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}
export function filterMovements(movements, {productId = '', direction = '', start = '', end = ''} = {}) {
  return movements.filter(m => {
    const date = localDateKey(m.date);
    return (!productId || m.productId === productId) && (!direction || m.direction === direction)
      && (!start || (date && date >= start)) && (!end || (date && date <= end));
  }).reverse().sort((a,b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
}
