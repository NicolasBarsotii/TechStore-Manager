import {localDateKey, filterMovements} from './inventory.js';
import {saleDate, saleTotalCents, saleCode, itemName, cents, sortSales, formatSaleDate} from './sales.js';
import {isLowStock, stockStatus} from './products.js';

const DAY = 86400000;
const keyFromMs = ms => new Date(ms).toISOString().slice(0,10);
export function dateMs(key) {
  if (typeof key !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return NaN;
  const ms = Date.parse(`${key}T00:00:00Z`);
  return Number.isFinite(ms) && keyFromMs(ms) === key ? ms : NaN;
}
export function periodPreset(preset, now = new Date()) {
  const end = localDateKey(now), first = `${end.slice(0,7)}-01`;
  if (preset === 'previous') {
    const last = keyFromMs(dateMs(first)-DAY);
    return {start:`${last.slice(0,7)}-01`,end:last};
  }
  if (preset === 'last30') return {start:keyFromMs(dateMs(end)-29*DAY),end};
  return {start:first,end};
}
export function validatePeriod({start,end}) {
  const a=dateMs(start), b=dateMs(end);
  if (!Number.isFinite(a)||!Number.isFinite(b)) return 'Informe duas datas válidas.';
  if (a>b) return 'A data inicial deve ser anterior ou igual à data final.';
  if ((b-a)/DAY+1>3660) return 'Selecione um período de até 3.660 dias.';
  if (a-((b-a)/DAY+1)*DAY < dateMs('0001-01-01')) return 'Período anterior fora do calendário permitido.';
  return '';
}
export function previousPeriod(period) {
  const error=validatePeriod(period); if(error) throw Error(error);
  const a=dateMs(period.start), b=dateMs(period.end);
  return {start:keyFromMs(a-(b-a+DAY)),end:keyFromMs(a-DAY)};
}
export const displayDate = key => key.split('-').reverse().join('/');
export function salesInPeriod(sales,{start,end}) {
  return sortSales(sales.filter(s=>{const d=saleDate(s), key=d?localDateKey(d):'';return key && key>=start && key<=end;}));
}
function totals(sales) {
  const revenueCents=sales.reduce((sum,s)=>sum+saleTotalCents(s),0);
  return {revenueCents,count:sales.length,units:sales.reduce((sum,s)=>sum+s.items.reduce((n,i)=>n+i.quantity,0),0),ticketCents:sales.length?Math.round(revenueCents/sales.length):0};
}
export function percentChange(current,previous) {return previous===0?null:(current-previous)/previous*100;}
function buckets(period,sales,monthly) {
  const map=new Map();
  if (monthly) {
    const d=new Date(dateMs(`${period.start.slice(0,7)}-01`));
    while (d.getTime()<=dateMs(period.end)) {const key=keyFromMs(d.getTime()).slice(0,7);map.set(key,{key,label:`${key.slice(5)}/${key.slice(0,4)}`,revenueCents:0,count:0});d.setUTCMonth(d.getUTCMonth()+1);}
  } else {
    for(let ms=dateMs(period.start);ms<=dateMs(period.end);ms+=DAY){const key=keyFromMs(ms);map.set(key,{key,label:displayDate(key).slice(0,5),revenueCents:0,count:0});}
  }
  for(const s of sales){const key=localDateKey(saleDate(s)), row=map.get(monthly?key.slice(0,7):key);row.revenueCents+=saleTotalCents(s);row.count++;}
  return [...map.values()].map(row=>({...row,revenue:row.revenueCents/100}));
}
export function buildReports({sales,products,movements=[]},period) {
  const error=validatePeriod(period);if(error)throw Error(error);
  const previous=previousPeriod(period), selected=salesInPeriod(sales,period), prior=salesInPeriod(sales,previous);
  const current=totals(selected), baseline=totals(prior);
  const ranking=new Map(), payments=new Map();
  for(const sale of selected){
    const payment=sale.payment||'Não informado';
    const row=payments.get(payment)||{payment,count:0,revenueCents:0};row.count++;row.revenueCents+=saleTotalCents(sale);payments.set(payment,row);
    for(const item of sale.items){const p=products.find(p=>p.id===item.productId);const r=ranking.get(item.productId)||{id:item.productId,name:p?.name??itemName(item,products),code:p?.code??item.productCode??item.productId,units:0,revenueCents:0};r.units+=item.quantity;r.revenueCents+=cents(item.unitPrice)*item.quantity;ranking.set(item.productId,r);}
  }
  const stock=products.map(p=>({...p,status:stockStatus(p),valueCents:BigInt(cents(p.price))*BigInt(p.quantity)})).sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
  const filteredMovements=filterMovements(movements,period);
  return {period,previous,current,baseline,selected,
    monthly:buckets(period,selected,true),
    trend:(dateMs(period.end)-dateMs(period.start))/DAY<93?buckets(period,selected,false):null,
    ranking:[...ranking.values()].sort((a,b)=>b.units-a.units||b.revenueCents-a.revenueCents||a.name.localeCompare(b.name,'pt-BR')),
    payments:[...payments.values()].sort((a,b)=>b.revenueCents-a.revenueCents||a.payment.localeCompare(b.payment,'pt-BR')).map(p=>({...p,revenue:p.revenueCents/100,share:current.revenueCents?p.revenueCents/current.revenueCents*100:0})),
    stock,stockValueCents:stock.reduce((n,p)=>n+p.valueCents,0n),lowStock:stock.filter(isLowStock),stockUnits:stock.reduce((n,p)=>n+p.quantity,0),emptyStock:stock.filter(p=>p.quantity===0).length,
    movements:filteredMovements,entries:filteredMovements.filter(m=>m.direction==='in').reduce((n,m)=>n+m.quantity,0),exits:filteredMovements.filter(m=>m.direction==='out').reduce((n,m)=>n+m.quantity,0),
    undated:sales.filter(s=>!saleDate(s)).length};
}

// Excel pt-BR: BOM, semicolon, CRLF, decimal comma; sanitize text that could be evaluated as a formula.
function csvCell(value) {
  let str=String(value??'');
  if(typeof value==='string' && (/^[\s\uFEFF]*[=+\-@]/u.test(str)||/^[\t\r\n]/.test(str))) str="'"+str;
  return `"${str.replaceAll('"','""')}"`;
}
export function toCSV(headers,rows){return '\uFEFF'+[headers,...rows].map(row=>row.map(csvCell).join(';')).join('\r\n')+'\r\n';}
export const decimal = value => typeof value==='bigint' ? `${value/100n},${String(value%100n).padStart(2,'0')}` : (value/100).toFixed(2).replace('.',',');
export function reportCSV(type,report,products=[]) {
  switch(type){
    case 'sales':return toCSV(['Venda','Data','Pagamento','Produtos','Unidades','Total (R$)'],report.selected.map(s=>[saleCode(s),formatSaleDate(s),s.payment,s.items.map(i=>`${itemName(i,products)} × ${i.quantity}`).join(' | '),s.items.reduce((n,i)=>n+i.quantity,0),decimal(saleTotalCents(s))]));
    case 'monthly':return toCSV(['Mês','Início do filtro','Fim do filtro','Vendas','Faturamento (R$)'],report.monthly.map(m=>[m.label,displayDate(report.period.start),displayDate(report.period.end),m.count,decimal(m.revenueCents)]));
    case 'ranking':return toCSV(['Código','Produto','Unidades vendidas','Faturamento (R$)'],report.ranking.map(p=>[p.code,p.name,p.units,decimal(p.revenueCents)]));
    case 'payments':return toCSV(['Pagamento','Vendas','Faturamento (R$)','Participação (%)'],report.payments.map(p=>[p.payment,p.count,decimal(p.revenueCents),p.share.toFixed(2).replace('.',',')]));
    case 'stock':case 'low':return toCSV(['Código','Produto','Categoria','Saldo atual','Estoque mínimo','Status','Preço de venda (R$)','Valor a preço de venda (R$)'],(type==='low'?report.lowStock:report.stock).map(p=>[p.code,p.name,p.category,p.quantity,p.minStock,p.status,decimal(cents(p.price)),decimal(p.valueCents)]));
    case 'comparison':return toCSV(['Período','Início','Fim','Vendas','Unidades','Faturamento (R$)','Ticket médio (R$)'],[['Selecionado',displayDate(report.period.start),displayDate(report.period.end),report.current.count,report.current.units,decimal(report.current.revenueCents),decimal(report.current.ticketCents)],['Anterior',displayDate(report.previous.start),displayDate(report.previous.end),report.baseline.count,report.baseline.units,decimal(report.baseline.revenueCents),decimal(report.baseline.ticketCents)]]);
    case 'movements':return toCSV(['Data','Código','Produto','Tipo','Quantidade','Saldo anterior','Saldo final','Motivo','Observação'],report.movements.map(m=>[new Date(m.date).toLocaleString('pt-BR'),m.productCode,m.productName,m.direction==='in'?'Entrada':'Saída',m.quantity,m.before,m.after,m.reason,m.note]));
    default:throw Error('Relatório inválido.');
  }
}
