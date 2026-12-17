import test from 'node:test';
import assert from 'node:assert/strict';
import {registerMovement, inventorySummary, filterMovements, localDateKey, MAX_STOCK} from '../src/utils/inventory.js';
import {changeStore, commitStore} from '../src/utils/store.js';
import {loadStore, saveStore, KEY} from '../src/services/storage.js';

const fresh = () => ({products:[{id:'p1',code:'TEC001',name:'Mouse',category:'Periféricos',price:89.9,quantity:5,minStock:3},{id:'p2',code:'TEC002',name:'Teclado',category:'Periféricos',price:100,quantity:10,minStock:5}],sales:[],movements:[]});
const action = (direction='in', quantity=2, overrides={}) => ({type:'stock',newId:'m1',date:'2026-12-16T18:00:00.000Z',values:{productId:'p1',direction,quantity,reason:direction==='out'?'Avaria ou perda':'Compra de mercadorias',note:' teste ',...overrides}});
function storageMock(initial=null) {let raw=initial;return {getItem:k=>{assert.equal(k,KEY);return raw;},setItem:(k,v)=>{assert.equal(k,KEY);raw=v;}};}

test('entrada atualiza somente o produto escolhido e grava histórico sem mutar a origem',()=>{
 const state=fresh(), snapshot=structuredClone(state), next=changeStore(state,action());
 assert.deepEqual(state,snapshot);assert.equal(next.products[0].quantity,7);assert.equal(next.products[1].quantity,10);
 assert.deepEqual(next.movements[0],{id:'m1',productId:'p1',productCode:'TEC001',productName:'Mouse',direction:'in',quantity:2,before:5,after:7,reason:'Compra de mercadorias',note:'teste',date:'2026-12-16T18:00:00.000Z'});
});
test('saída exata zera o saldo e atualiza indicadores',()=>{
 const next=registerMovement(fresh(),action('out',5));assert.equal(next.products[0].quantity,0);assert.equal(next.movements[0].after,0);assert.deepEqual(inventorySummary(next.products),{units:10,low:1,empty:1,products:2});
});
test('saída maior que o saldo não modifica estado nem grava armazenamento',()=>{
 const state=fresh();let writes=0;assert.throws(()=>commitStore({},state,action('out',6),()=>writes++),/insuficiente/);assert.equal(writes,0);assert.equal(state.products[0].quantity,5);assert.equal(state.movements.length,0);
});
test('rejeita quantidades vazias, fracionárias, negativas, inválidas ou fora do limite',()=>{
 for(const quantity of ['', ' ', 0,-1,1.5,NaN,Infinity,true,null,MAX_STOCK+1]) assert.throws(()=>registerMovement(fresh(),action('in',quantity)));
 const state=fresh();state.products[0].quantity=MAX_STOCK;assert.throws(()=>registerMovement(state,action()),/limite/);
});
test('rejeita produto, tipo, motivo, observação, identificador e data inválidos',()=>{
 for(const overrides of [{productId:'missing'},{direction:'x'},{direction:'toString'},{reason:'Venda'},{note:'x'.repeat(301)},{note:12}])assert.throws(()=>registerMovement(fresh(),action('in',2,overrides)));
 assert.throws(()=>registerMovement(fresh(),{...action(),newId:''}));assert.throws(()=>registerMovement(fresh(),{...action(),date:'invalid'}));assert.throws(()=>registerMovement(registerMovement(fresh(),action()),action()),/duplicado/);
});
test('movimentações consecutivas usam saldo atualizado e preservam o histórico',()=>{
 const first=changeStore(fresh(),action('out',4));const second=changeStore(first,{...action('in',3),newId:'m2'});assert.equal(second.products[0].quantity,4);assert.equal(second.movements[1].before,1);assert.equal(second.movements[1].after,4);assert.equal(second.movements.length,2);
});
test('produto movimentado não pode ser excluído; edição preserva saldo e nome histórico',()=>{
 const next=changeStore(fresh(),action());assert.throws(()=>changeStore(next,{type:'delete',id:'p1'}),/movimentações/);
 const updated=changeStore(next,{type:'edit',id:'p1',values:{...next.products[0],name:'Mouse novo',quantity:99}});assert.equal(updated.products[0].quantity,7);assert.equal(updated.movements[0].productName,'Mouse');
});
test('filtros de histórico combinam produto, tipo e período inclusivo e ordenam',()=>{
 const entries=[{id:'a',productId:'p1',direction:'in',date:new Date(2026,11,15,12).toISOString()},{id:'b',productId:'p2',direction:'out',date:new Date(2026,11,16,12).toISOString()},{id:'c',productId:'p1',direction:'out',date:new Date(2026,11,16,18).toISOString()}];
 assert.equal(localDateKey(entries[2].date),'2026-12-16');assert.deepEqual(filterMovements(entries).map(m=>m.id),['c','b','a']);assert.deepEqual(filterMovements(entries,{productId:'p1',direction:'out',start:'2026-12-16',end:'2026-12-16'}).map(m=>m.id),['c']);assert.equal(filterMovements(entries,{end:'2026-12-14'}).length,0);assert.equal(entries[0].id,'a');
});
test('compatibilidade com dados da v0.2.0 e persistência em uma única gravação',()=>{
 const old=fresh();old.sales=[{id:1,items:[{productId:'p1',quantity:1,unitPrice:89.9}]}];const storage=storageMock(JSON.stringify(old));assert.deepEqual(loadStore(storage),old);
 let writes=0;const next=commitStore(storage,loadStore(storage),action(),(s,v)=>{writes++;saveStore(s,v);});assert.equal(writes,1);assert.deepEqual(loadStore(storage),next);assert.deepEqual(next.sales,old.sales);assert.equal(next.products[0].quantity,7);assert.equal(next.movements.length,1);
});
test('falha de persistência não retorna estado atualizado',()=>{
 const state=fresh(), snapshot=structuredClone(state);assert.throws(()=>commitStore({},state,action(),()=>{throw Error('Quota');}),/Nenhuma alteração/);assert.deepEqual(state,snapshot);
});
