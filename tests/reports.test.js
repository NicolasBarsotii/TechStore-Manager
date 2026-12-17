import test from 'node:test';
import assert from 'node:assert/strict';
import {buildReports,periodPreset,previousPeriod,validatePeriod,percentChange,toCSV,reportCSV,dateMs} from '../src/utils/reports.js';
import {products,sales} from '../src/data/mockData.js';
import {registerSale} from '../src/utils/sales.js';
import {registerMovement} from '../src/utils/inventory.js';
const date=(y,m,d,h=12)=>new Date(y,m-1,d,h).toISOString();
const p={start:'2026-12-01',end:'2026-12-16'};
const base=()=>({products:structuredClone(products),sales:structuredClone(sales),movements:[]});
const newSale=(state,id='test',quantity=2,day=16)=>registerSale(state,{newId:id,date:date(2026,12,day),values:{payment:'Pix',items:[{productId:'TEC001',quantity,expectedUnitCents:8990}]}});
test('period presets handle leap years and January rollover',()=>{
 assert.deepEqual(periodPreset('previous',new Date(2024,2,10)),{start:'2024-02-01',end:'2024-02-29'});
 assert.deepEqual(periodPreset('previous',new Date(2027,0,1)),{start:'2026-12-01',end:'2026-12-31'});
 assert.deepEqual(periodPreset('last30',new Date(2026,11,16)),{start:'2026-11-17',end:'2026-12-16'});
 assert.deepEqual(periodPreset('current',new Date(2026,11,16)),p);
});
test('validates calendar, order, missing dates and range limit',()=>{
 assert.equal(validatePeriod(p),'');assert.ok(validatePeriod({start:'',end:p.end}));assert.ok(validatePeriod({start:p.end,end:p.start}));assert.ok(validatePeriod({start:'2026-02-30',end:p.end}));assert.ok(validatePeriod({start:'2000-01-01',end:p.end}));assert.ok(Number.isNaN(dateMs('2026-2-01')));
});
test('previous period includes equal number of calendar days across year boundaries',()=>{
 assert.deepEqual(previousPeriod(p),{start:'2026-11-15',end:'2026-11-30'});
 assert.deepEqual(previousPeriod({start:'2027-01-01',end:'2027-01-01'}),{start:'2026-12-31',end:'2026-12-31'});
});
test('seed reports reconcile all totals and include legacy card',()=>{
 const r=buildReports(base(),p);assert.equal(r.current.revenueCents,761830);assert.equal(r.current.count,5);assert.equal(r.current.units,17);assert.equal(r.current.ticketCents,152366);assert.equal(r.ranking.reduce((n,x)=>n+x.revenueCents,0),r.current.revenueCents);assert.equal(r.payments.reduce((n,x)=>n+x.revenueCents,0),r.current.revenueCents);assert.equal(r.payments.find(x=>x.payment==='Cartão').count,2);assert.equal(r.ranking[0].units,5);assert.equal(r.monthly[0].revenueCents,761830);assert.equal(r.trend.length,16);assert.equal(r.trend.reduce((n,x)=>n+x.revenueCents,0),761830);
});
test('date boundaries are inclusive in local time and exclude invalid dates',()=>{
 const s=base();s.sales=[{id:8,date:date(2026,12,1,0),payment:'Pix',items:sales[0].items},{id:9,date:date(2026,12,16,23),payment:'Pix',items:sales[0].items},{id:10,date:date(2026,12,17,0),payment:'Pix',items:sales[0].items},{id:11,date:'bad',items:[]}];const r=buildReports(s,p);assert.equal(r.current.count,2);assert.equal(r.undated,1);assert.equal(r.selected[0].id,9);
});
test('comparison uses identical period length and protects zero baseline',()=>{
 const s=base();s.sales.push({...sales[0],id:9,date:date(2026,11,30)});const r=buildReports(s,p);assert.equal(r.baseline.count,1);assert.equal(r.baseline.revenueCents,26970);assert.equal(percentChange(200,100),100);assert.equal(percentChange(0,100),-100);assert.equal(percentChange(0,0),null);assert.equal(percentChange(100,0),null);
});
test('monthly buckets include empty months and partial month filtering',()=>{
 const r=buildReports(base(),{start:'2026-10-01',end:'2026-12-05'});assert.deepEqual(r.monthly.map(x=>x.revenueCents),[0,0,206950]);assert.equal(r.current.count,2);assert.equal(buildReports(base(),{start:'2026-01-01',end:'2026-12-31'}).trend,null);
});
test('empty period remains valid, with zero totals and no rankings or payments',()=>{
 const r=buildReports(base(),{start:'2027-01-01',end:'2027-01-05'});assert.deepEqual(r.current,{revenueCents:0,count:0,units:0,ticketCents:0});assert.deepEqual(r.ranking,[]);assert.deepEqual(r.payments,[]);assert.equal(r.trend.length,5);assert.equal(r.stockUnits,35);
});
test('new sale updates reports, stock and movement totals without changing base',()=>{
 const s=base(), next=newSale(s), r=buildReports(next,p);assert.equal(r.current.revenueCents,779810);assert.equal(r.current.count,6);assert.equal(r.stockUnits,33);assert.equal(r.exits,2);assert.equal(r.movements.length,1);assert.equal(s.products[0].quantity,3);assert.equal(s.sales.length,5);
});
test('stock snapshot is independent of sales dates and flags equality and zero',()=>{
 const s=base();s.products[0].quantity=5;s.products[1].quantity=0;const r=buildReports(s,{start:'2027-01-01',end:'2027-01-01'});assert.equal(r.lowStock.length,3);assert.equal(r.emptyStock,1);assert.equal(r.stock.find(x=>x.id==='TEC001').status,'Estoque baixo');assert.equal(r.stock.find(x=>x.id==='TEC002').status,'Sem estoque');
});
test('manual entries affect movement and stock reports but not revenue',()=>{
 const s=registerMovement(base(),{newId:'m1',date:date(2026,12,16),values:{productId:'TEC001',direction:'in',quantity:10,reason:'Compra de mercadorias'}});const r=buildReports(s,p);assert.equal(r.stockUnits,45);assert.equal(r.entries,10);assert.equal(r.current.revenueCents,761830);
});
test('historical amounts survive catalogue price changes',()=>{
 const s=newSale(base());s.products[0].price=999;const r=buildReports(s,p);assert.equal(r.current.revenueCents,779810);assert.equal(r.ranking.find(x=>x.id==='TEC001').revenueCents,44950);
});
test('CSV emits UTF-8 BOM, semicolon, CRLF and escaped quotes',()=>{
 const csv=toCSV(['Produto','Quantidade'],[['Café; "grande"',2],['linha\nextra',3]]);assert.equal(csv,'\uFEFF"Produto";"Quantidade"\r\n"Café; ""grande""";"2"\r\n"linha\nextra";"3"\r\n');
});
test('CSV neutralizes formula-like text, preserving ordinary negative numbers',()=>{
 const csv=toCSV(['Dado'],[['=1+1'],['  +cmd'],['@SUM(1)'],['-texto'],['\tfoo'],[-5]]);for(const val of ["'=1+1","'  +cmd","'@SUM(1)","'-texto","'\tfoo"])assert.ok(csv.includes(`"${val}"`));assert.ok(csv.includes('"-5"'));
});
test('all eight CSV exports work and reflect filters and decimal comma',()=>{
 const s=base(),r=buildReports(s,{start:'2026-12-02',end:'2026-12-02'});for(const type of ['sales','monthly','ranking','payments','stock','low','comparison','movements'])assert.ok(reportCSV(type,r,s.products).startsWith('\uFEFF'));const csv=reportCSV('sales',r,s.products);assert.ok(csv.includes('269,70'));assert.ok(csv.includes('#001'));assert.ok(!csv.includes('#002'));assert.ok(reportCSV('low',r,s.products).includes('TEC001'));assert.ok(!reportCSV('low',r,s.products).includes('TEC004'));assert.throws(()=>reportCSV('invalid',r));
});
test('stock valuation uses exact cents even above Number safe integer',()=>{
 const s=base();s.products=[{...s.products[0],price:99999999,quantity:999999999}];const r=buildReports(s,p);assert.equal(r.stockValueCents,99999999n*100n*999999999n);assert.ok(reportCSV('stock',r).includes('99999998900000001,00'));
});
