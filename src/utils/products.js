export const categories=['Computadores e notebooks','Periféricos','Acessórios','Hardware'];
export const isLowStock=p=>p.quantity<=p.minStock;
export const stockStatus=p=>p.quantity===0?'Sem estoque':isLowStock(p)?'Estoque baixo':'Normal';
export function hasHistory(state,id){return state.sales.some(s=>s.items.some(i=>i.productId===id))||state.movements.some(m=>m.productId===id);}
export function changeProduct(state,action){
 const current=state.products.find(p=>p.id===action.id);
 if(action.type==='delete'){
  if(!current)throw Error('Produto não encontrado.');
  if(hasHistory(state,current.id))throw Error('Produtos com movimentações ou vendas não podem ser excluídos.');
  return {...state,products:state.products.filter(p=>p.id!==current.id)};
 }
 if(!['create','edit'].includes(action.type))throw Error('Operação inválida.');
 if(action.type==='edit'&&!current)throw Error('Produto não encontrado.');
 if(action.type==='create'&&(typeof action.newId!=='string'||!action.newId.trim()||action.newId.length>200||state.products.some(p=>p.id===action.newId)||typeof action.date!=='string'||!Number.isFinite(Date.parse(action.date))))throw Error('Identificador ou data de cadastro inválidos.');
 const f=action.values??{};const code=String(f.code??'').trim().toUpperCase(),name=String(f.name??'').trim();
 if(!code||!name||code.length>30||name.length>120||!categories.includes(f.category))throw Error('Preencha código, nome e categoria válidos.');
 if(state.products.some(p=>p.code.trim().toUpperCase()===code&&p.id!==current?.id))throw Error('Este código já está cadastrado.');
 const price=Number(f.price),quantity=current?current.quantity:Number(f.quantity),minStock=Number(f.minStock);
 if(!['string','number'].includes(typeof f.price)||String(f.price??'').trim()===''||!Number.isFinite(price)||price<=0||price>99999999||Math.abs(price*100-Math.round(price*100))>0.00001)throw Error('Informe um preço positivo com até duas casas decimais.');
 if((!current&&(!['string','number'].includes(typeof f.quantity)||String(f.quantity??'').trim()===''))||!['string','number'].includes(typeof f.minStock)||String(f.minStock??'').trim()===''||![quantity,minStock].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=999999999))throw Error('Informe quantidades inteiras e não negativas.');
 const product={id:current?.id??action.newId,code,name,category:f.category,price:Math.round(price*100)/100,quantity,minStock,createdAt:current?.createdAt??action.date};
 const sales=current?state.sales.map(s=>s.items.some(i=>i.productId===current.id&&(i.productName===undefined||i.productCode===undefined))?{...s,items:s.items.map(i=>i.productId===current.id?{...i,productName:i.productName??current.name,productCode:i.productCode??current.code}:i)}:s):state.sales;
 return {...state,sales,products:current?state.products.map(p=>p.id===current.id?product:p):[...state.products,product]};
}
