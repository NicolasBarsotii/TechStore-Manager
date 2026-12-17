import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createDemoStore} from '../src/data/demoStore.js';
import {products,sales} from '../src/data/mockData.js';
import {loadStore,saveStore,decodeStore,KEY} from '../src/services/storage.js';
import {validateStore,createBackup,parseBackup} from '../src/utils/backup.js';
import {buildReports,periodPreset,reportCSV} from '../src/utils/reports.js';
import {monthlySummary,registerSale,itemName} from '../src/utils/sales.js';
import {changeProduct} from '../src/utils/products.js';
const today=new Date(2026,11,16,12);
const oldState=()=>structuredClone({products,sales,movements:[]});
const file=name=>readFileSync(new URL(`../${name}`,import.meta.url),'utf8');
test('fresh demo includes balanced stock and all sales have matching movements',()=>{
 const state=createDemoStore(today);assert.deepEqual(validateStore(state),state);assert.equal(state.sales.length,8);assert.equal(state.movements.length,11);assert.deepEqual(state.products.map(p=>p.quantity),[3,12,2,18]);assert.ok(state.sales.every(s=>Date.parse(s.date)<=today.getTime()));
});
test('demo always includes current and prior comparison periods across year and leap-day boundaries',()=>{
 for(const now of [new Date(2027,0,1,0),new Date(2028,1,29,12),new Date(2029,2,31,12),new Date(2026,11,16,12)]){
  const state=createDemoStore(now);validateStore(state);const result=buildReports(state,periodPreset('current',now));assert.equal(result.current.count,5);assert.equal(result.baseline.count,3);assert.equal(result.current.revenueCents,761830);assert.equal(monthlySummary(state.sales,state.products,now).revenue,7618.3);assert.ok(state.sales.every(s=>Date.parse(s.date)<=now.getTime()));
 }
});
test('independent initial states do not mutate legacy fixtures or share object references',()=>{const a=createDemoStore(today),b=createDemoStore(today);a.products[0].quantity=999;assert.equal(b.products[0].quantity,3);assert.equal(products[0].quantity,3);assert.equal(sales.length,5);});
test('existing records including empty stores are never automatically re-seeded or re-dated',()=>{for(const state of [oldState(),{products:[],sales:[],movements:[]}]){const storage={getItem:key=>{assert.equal(key,KEY);return JSON.stringify(state);}};assert.deepEqual(loadStore(storage,new Date(2030,0,1)),state);}assert.throws(()=>decodeStore('null'));assert.throws(()=>decodeStore('{bad'));});
test('newly seeded storage remains stable in later months and supports complete backup roundtrip',()=>{let raw=null;const storage={getItem:()=>raw,setItem:(_,v)=>raw=v};const initial=loadStore(storage,today);saveStore(storage,initial);assert.deepEqual(loadStore(storage,new Date(2027,0,2)),initial);assert.deepEqual(parseBackup(JSON.stringify(createBackup(initial,today))).data,initial);});
test('fresh demo supports a new sale, stock change, reports and all CSV exports',()=>{const state=createDemoStore(today);const next=registerSale(state,{newId:'real-demo-9',date:today.toISOString(),values:{payment:'Dinheiro',items:[{productId:'TEC001',quantity:1,expectedUnitCents:8990}]}});validateStore(next);assert.equal(next.sales.at(-1).number,9);assert.equal(next.products[0].quantity,2);const report=buildReports(next,periodPreset('current',today));assert.equal(report.current.count,6);for(const type of ['sales','monthly','comparison','ranking','payments','stock','low','movements'])assert.ok(reportCSV(type,report,next.products).startsWith('\uFEFF'));});
test('editing a legacy product freezes historical labels without changing its original price or quantity',()=>{const state=oldState(),p=state.products[0];const next=changeProduct(state,{type:'edit',id:p.id,values:{...p,name:'Nome alterado',code:'NOVO',price:109.9}});validateStore(next);assert.equal(itemName(next.sales[0].items[0],next.products),p.name);assert.equal(next.sales[0].items[0].productCode,p.code);assert.equal(next.sales[0].items[0].unitPrice,p.price);assert.equal(next.sales[0].items[0].quantity,3);assert.equal(state.sales[0].items[0].productName,undefined);});
test('release configuration matches package, favicon and SPA routes',()=>{const p=JSON.parse(file('package.json')),v=JSON.parse(file('vercel.json'));assert.equal(p.version,'1.0.0');assert.equal(v.framework,'vite');assert.equal(v.outputDirectory,'dist');assert.deepEqual(v.rewrites,[{source:'/(.*)',destination:'/index.html'}]);assert.match(file('index.html'),/href="\/favicon\.svg"/);assert.match(file('public/favicon.svg'),/<svg/);assert.match(file('src/components/Sidebar/Sidebar.jsx'),/v1\.0\.0/);for(const path of ['produtos','estoque','vendas','relatorios','configuracoes'])assert.ok(file('src/App.jsx').includes(`path="${path}"`));});
