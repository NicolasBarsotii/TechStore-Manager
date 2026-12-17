import {normalizeText as normalize} from './text.js';
import {localDateKey, MAX_STOCK} from './inventory.js';

export const paymentMethods = ['Pix', 'Dinheiro', 'Cartão de crédito', 'Cartão de débito', 'Transferência bancária'];
export const MAX_SALE_CENTS = 99999999999;
export const cents = value => Math.round(value * 100);
export const saleTotalCents = sale => sale.items.reduce((sum, item) => sum + cents(item.unitPrice) * item.quantity, 0);
export const saleTotal = sale => saleTotalCents(sale) / 100;
export const saleCode = sale => `#${String(sale.number ?? sale.id).padStart(3, '0')}`;
// v0.1–0.3 seed contained only a day of December 2026. Never re-date it or deduct its stock again.
export function saleDate(sale) {
  if (typeof sale.date === 'string' && Number.isFinite(Date.parse(sale.date))) return new Date(sale.date);
  if (Number.isInteger(sale.day) && sale.day >= 1 && sale.day <= 31) return new Date(2026, 11, sale.day, 12);
  return null;
}
export function formatSaleDate(sale) {
  const date = saleDate(sale);
  if (!date) return 'Data não informada';
  return sale.date ? date.toLocaleString('pt-BR', {dateStyle:'short', timeStyle:'short'}) : `${date.toLocaleDateString('pt-BR')} · legado`;
}
export function itemName(item, products) {
  return item.productName ?? products.find(p => p.id === item.productId)?.name ?? item.productId;
}
export function sortSales(sales) {
  return [...sales].reverse().sort((a,b)=>(saleDate(b)?.getTime() ?? 0)-(saleDate(a)?.getTime() ?? 0));
}
export function filterSales(sales, products, {query='', payment='', start='', end=''}={}) {

  const needle = normalize(query.trim());
  return sortSales(sales.filter(sale => {
    const date = saleDate(sale), key = date ? localDateKey(date) : '';
    return (!payment || sale.payment === payment) && (!start || (key && key >= start)) && (!end || (key && key <= end)) &&
      normalize([saleCode(sale), ...sale.items.flatMap(item=>[itemName(item,products),item.productCode ?? products.find(p=>p.id===item.productId)?.code ?? ''])].join(' ')).includes(needle);
  }));
}
// Validate the whole cart first. One state change contains the sale, stock balances and audit entries.
export function registerSale(state, action) {
  const {items, payment} = action.values ?? {};
  if (!paymentMethods.includes(payment)) throw Error('Selecione uma forma de pagamento válida.');
  if (!Array.isArray(items) || !items.length) throw Error('Adicione pelo menos um produto à venda.');
  if (typeof action.newId !== 'string' || !action.newId.trim() || state.sales.some(s=>String(s.id)===action.newId)) throw Error('Identificador de venda inválido ou duplicado.');
  if (typeof action.date !== 'string' || !Number.isFinite(Date.parse(action.date))) throw Error('Data da venda inválida.');
  const date = new Date(action.date).toISOString();
  const number = state.sales.reduce((max,s)=>Math.max(max,Number.isSafeInteger(s.number)?s.number:Number.isSafeInteger(s.id)?s.id:0),0)+1;
  if (!Number.isSafeInteger(number)) throw Error('Limite de numeração atingido.');
  const seen = new Set(), balances = new Map(), movements = [];
  let total = 0;
  const saleItems = items.map((item,index) => {
    const product = state.products.find(p=>p.id===item?.productId);
    if (!product) throw Error('Um dos produtos não está mais disponível.');
    if (seen.has(product.id)) throw Error('Produto duplicado no carrinho.');
    seen.add(product.id);
    const quantity = item.quantity;
    if (!Number.isSafeInteger(quantity) || quantity<=0 || quantity>MAX_STOCK) throw Error(`Quantidade inválida: ${product.name}.`);
    if (!Number.isSafeInteger(product.quantity) || product.quantity<0 || product.quantity>MAX_STOCK || quantity>product.quantity) throw Error(`Estoque insuficiente: ${product.name}. Disponível: ${product.quantity} un.`);
    const unit = cents(product.price);
    if (!Number.isSafeInteger(unit) || unit<=0 || product.price>99999999 || Math.abs(product.price*100-unit)>0.00001) throw Error(`Preço inválido: ${product.name}.`);
    if (item.expectedUnitCents !== unit) throw Error(`Preço alterado: ${product.name}. Revise o carrinho.`);
    const subtotal = unit*quantity;
    if (!Number.isSafeInteger(subtotal) || subtotal>MAX_SALE_CENTS-total) throw Error('O valor total ultrapassa o limite permitido.');
    total += subtotal;
    const after = product.quantity-quantity;
    balances.set(product.id,after);
    const movementId = `sale:${action.newId}:${index}`;
    if (state.movements.some(m=>m.id===movementId)) throw Error('Identificador de movimentação duplicado.');
    movements.push({id:movementId, saleId:action.newId, productId:product.id, productCode:product.code, productName:product.name,
      direction:'out', quantity, before:product.quantity, after, reason:'Venda', note:`Venda ${saleCode({number})}`, date});
    return {productId:product.id, productCode:product.code, productName:product.name, quantity, unitPrice:unit/100};
  });
  const sale = {id:action.newId, number, date, payment, items:saleItems, totalCents:total};
  return {...state, products:state.products.map(p=>balances.has(p.id)?{...p,quantity:balances.get(p.id)}:p), sales:[...state.sales,sale], movements:[...state.movements,...movements]};
}
export function monthlySummary(sales, products, now=new Date()) {
  const year=now.getFullYear(), month=now.getMonth();
  const monthSales=sales.filter(s=>{const d=saleDate(s);return d && d.getFullYear()===year && d.getMonth()===month && localDateKey(d)<=localDateKey(now);});
  const daily=Array.from({length:new Date(year,month+1,0).getDate()},(_,i)=>({day:String(i+1).padStart(2,'0'), cents:0}));
  const ranks=new Map();
  let revenue=0;
  for (const sale of monthSales) {
    const total=saleTotalCents(sale); revenue+=total;daily[saleDate(sale).getDate()-1].cents+=total;
    for(const item of sale.items){const prev=ranks.get(item.productId);ranks.set(item.productId,{id:item.productId,name:products.find(p=>p.id===item.productId)?.name ?? itemName(item,products),sold:(prev?.sold ?? 0)+item.quantity});}
  }
  return {revenue:revenue/100, count:monthSales.length, chart:daily.map(d=>({day:d.day,total:d.cents/100})), ranking:[...ranks.values()].sort((a,b)=>b.sold-a.sold||a.name.localeCompare(b.name)), recent:sortSales(sales).slice(0,5)};
}
