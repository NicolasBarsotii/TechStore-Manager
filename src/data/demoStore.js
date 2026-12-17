import {products} from './mockData.js';
import {registerSale, cents} from '../utils/sales.js';
import {registerMovement} from '../utils/inventory.js';

// New installations only: use relative dates, not a permanently fixed demo month.
// Existing stored records and v1 backups are never re-dated or re-seeded.
export function createDemoStore(now = new Date()) {
  if (!(now instanceof Date) || !Number.isFinite(now.getTime())) throw Error('Data de demonstração inválida.');
  const y = now.getFullYear(), m = now.getMonth(), day = now.getDate();
  const currentDay = d => new Date(y, m, Math.min(d, day), 0, 0).toISOString();
  const priorDay = d => new Date(y, m, 1 - day + Math.min(d, day) - 1, 0, 0).toISOString();
  const opening = new Date(y, m, 1 - day - 1, 0, 0).toISOString();
  const plans = [
    [priorDay(1), 'Pix', [['TEC001',2],['TEC002',1]]],
    [priorDay(4), 'Cartão de débito', [['TEC004',2]]],
    [priorDay(8), 'Dinheiro', [['TEC003',1]]],
    [currentDay(2), 'Pix', [['TEC001',3]]],
    [currentDay(5), 'Cartão de crédito', [['TEC003',2]]],
    [currentDay(8), 'Pix', [['TEC004',4]]],
    [currentDay(12), 'Cartão de débito', [['TEC002',5]]],
    [currentDay(15), 'Pix', [['TEC003',3]]],
  ];
  const sold = new Map();
  for (const [, , items] of plans) for (const [id, q] of items) sold.set(id, (sold.get(id) ?? 0) + q);
  let state = {products: products.map(p => ({...p, createdAt:opening, quantity:p.quantity+(sold.get(p.id)??0)+(p.id==='TEC001'?1:0)-(p.id==='TEC004'?5:0)})), sales:[], movements:[]};
  state = registerMovement(state,{type:'stock',newId:'demo-receipt',date:opening,values:{productId:'TEC004',direction:'in',quantity:5,reason:'Compra de mercadorias',note:'Reposição demonstrativa'}});
  state = registerMovement(state,{type:'stock',newId:'demo-adjustment',date:opening,values:{productId:'TEC001',direction:'out',quantity:1,reason:'Ajuste de estoque',note:'Ajuste demonstrativo'}});
  for (const [index,[date,payment,items]] of plans.entries()) {
    state = registerSale(state,{type:'sale',newId:`demo-sale-${index+1}`,date,values:{payment,items:items.map(([productId,quantity])=>({productId,quantity,expectedUnitCents:cents(state.products.find(p=>p.id===productId).price)}))}});
  }
  return state;
}
