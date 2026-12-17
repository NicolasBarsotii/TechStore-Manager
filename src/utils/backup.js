import {categories} from './products.js';
import {MAX_STOCK,movementReasons} from './inventory.js';
import {MAX_SALE_CENTS,paymentMethods,cents} from './sales.js';
export const BACKUP_FORMAT='techstore-manager';
export const BACKUP_VERSION=1;
export const MAX_BACKUP_BYTES=10*1024*1024;
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const text=(v,max=300)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
const integer=(v,min=0,max=MAX_STOCK)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const date=v=>typeof v==='string'&&Number.isFinite(Date.parse(v));
const price=v=>typeof v==='number'&&Number.isFinite(v)&&v>0&&v<=99999999&&Math.abs(v*100-cents(v))<.00001;
function check(ok,msg){if(!ok)throw Error(`Backup inválido: ${msg}.`);}
function unique(set,v,msg){check(!set.has(v),msg);set.add(v);}
// Validate structure and relationships, not an historical reconstruction of legacy opening balances.
export function validateStore(state){
 check(object(state)&&['products','sales','movements'].every(k=>Array.isArray(state[k])), 'estrutura de dados incorreta');
 const ids=new Set(),codes=new Set(),salesIds=new Set(),numbers=new Set(),movementIds=new Set(), salesById=new Map(),lastBalances=new Map(),saleMovements=new Map();
 for(const p of state.products){
  check(object(p)&&text(p.id,200)&&text(p.code,30)&&text(p.name,120)&&categories.includes(p.category)&&price(p.price)&&integer(p.quantity)&&integer(p.minStock)&&(p.createdAt===undefined||date(p.createdAt)), 'produto com campos inválidos');
  unique(ids,p.id,'identificador de produto duplicado');unique(codes,p.code.trim().toUpperCase(),'código de produto duplicado');
 }
 let revenue=0;
 for(const s of state.sales){
  check(object(s)&&(text(s.id,200)||integer(s.id,1,Number.MAX_SAFE_INTEGER))&&Array.isArray(s.items)&&s.items.length>0,'venda inválida');
  unique(salesIds,String(s.id),'identificador de venda duplicado');salesById.set(String(s.id),s);
  const modern=s.date!==undefined||s.number!==undefined||s.totalCents!==undefined;
  if(modern){check(date(s.date)&&integer(s.number,1,Number.MAX_SAFE_INTEGER)&&paymentMethods.includes(s.payment)&&integer(s.totalCents,1,MAX_SALE_CENTS),'dados da venda inválidos');unique(numbers,s.number,'número de venda duplicado');}
  else {check((s.day===undefined||integer(s.day,1,31))&&(s.payment===undefined||[...paymentMethods,'Cartão'].includes(s.payment)),'venda legada inválida');if(typeof s.id==='number')unique(numbers,s.id,'número de venda duplicado');}
  let total=0;const seen=new Set();
  for(const i of s.items){check(object(i)&&ids.has(i.productId)&&integer(i.quantity,1)&&price(i.unitPrice),'item de venda inválido ou produto inexistente');
   if(modern){unique(seen,i.productId,'item de venda duplicado');check(text(i.productName,120)&&text(i.productCode,30),'snapshot de venda inválido');}
   else check((i.productName===undefined||text(i.productName,120))&&(i.productCode===undefined||text(i.productCode,30)),'snapshot legado inválido');
   total+=cents(i.unitPrice)*i.quantity;check(integer(total,1,MAX_SALE_CENTS),'valor de venda fora do limite');
  }
  if(modern)check(total===s.totalCents,'total da venda divergente');revenue+=total;check(Number.isSafeInteger(revenue),'faturamento acumulado fora do limite');
 }
 for(const m of state.movements){
  check(object(m)&&text(m.id,300)&&ids.has(m.productId)&&text(m.productName,120)&&text(m.productCode,30)&&['in','out'].includes(m.direction)&&integer(m.quantity,1)&&integer(m.before)&&integer(m.after)&&date(m.date)&&typeof m.note==='string'&&m.note.length<=300,'movimentação inválida');
  unique(movementIds,m.id,'identificador de movimentação duplicado');
  check(m.after===m.before+(m.direction==='in'?m.quantity:-m.quantity),'saldo da movimentação divergente');
  if(lastBalances.has(m.productId))check(lastBalances.get(m.productId)===m.before,'sequência de saldos divergente');lastBalances.set(m.productId,m.after);
  if(m.reason==='Venda'){
   const s=salesById.get(String(m.saleId)),i=s?.items.find(i=>i.productId===m.productId);
   check(s&&s.date&&m.direction==='out'&&i&&i.quantity===m.quantity&&i.productName===m.productName&&i.productCode===m.productCode&&s.date===m.date,'movimentação de venda divergente');
   const key=JSON.stringify([String(s.id),m.productId]);check(!saleMovements.has(key),'baixa de venda duplicada');saleMovements.set(key,true);
  }else check(m.saleId===undefined&&movementReasons[m.direction].includes(m.reason),'motivo de movimentação inválido');
 }
 for(const p of state.products)if(lastBalances.has(p.id))check(lastBalances.get(p.id)===p.quantity,'saldo atual divergente do histórico');
 for(const s of state.sales)if(s.date!==undefined)for(const i of s.items)check(saleMovements.has(JSON.stringify([String(s.id),i.productId])),'venda sem movimentação correspondente');
 return {products:state.products,sales:state.sales,movements:state.movements};
}
export function createBackup(state,now=new Date()){
 const data=validateStore(state);
 return {format:BACKUP_FORMAT,schemaVersion:BACKUP_VERSION,exportedAt:now.toISOString(),data};
}
export function parseBackup(raw){
 if(typeof raw!=='string'||new TextEncoder().encode(raw).length>MAX_BACKUP_BYTES)throw Error('Arquivo excede o limite de 10 MB.');
 let payload;try{payload=JSON.parse(raw.replace(/^\uFEFF/,''));}catch{throw Error('Arquivo JSON inválido.');}
 check(object(payload)&&payload.format===BACKUP_FORMAT&&payload.schemaVersion===BACKUP_VERSION&&date(payload.exportedAt),'formato ou versão não suportados');
 return {exportedAt:payload.exportedAt,data:validateStore(payload.data)};
}
export function restoreStore(storage,data,save){const next=validateStore(data);try{save(storage,next);}catch{throw Error('Não foi possível restaurar os dados. Nenhuma alteração foi aplicada.');}return next;}
