import {normalizeText as normalize} from '../../utils/text.js';
import TableScroll from '../../components/UI/TableScroll';
import {useState} from 'react';
import {Plus,Trash2,ShoppingCart,Search,CheckCircle} from 'lucide-react';
import {cents,MAX_SALE_CENTS,paymentMethods} from '../../utils/sales.js';
import {money} from '../../data/mockData.js';

export default function SaleForm({products,onSave}) {
  const [query,setQuery]=useState(''), [selected,setSelected]=useState(''), [quantity,setQuantity]=useState('1');
  const [cart,setCart]=useState([]), [payment,setPayment]=useState(''), [error,setError]=useState('');
  const lines=cart.map(line=>({...line,product:products.find(p=>p.id===line.productId)}));
  const invalid=lines.some(l=>!l.product || !Number.isSafeInteger(l.quantity) || l.quantity<1 || l.quantity>l.product.quantity);
  const total=lines.reduce((sum,l)=>sum+(l.product&&Number.isSafeInteger(l.quantity)&&l.quantity>0?cents(l.product.price)*l.quantity:0),0);
  const totalValid=Number.isSafeInteger(total)&&total>0&&total<=MAX_SALE_CENTS;
  const available=products.filter(p=>p.quantity>0&&normalize(`${p.code} ${p.name}`).includes(normalize(query.trim())));
  const choice=available.find(p=>p.id===selected);
  const inCart=cart.find(l=>l.productId===selected)?.quantity??0;
  const existingValid=Number.isSafeInteger(inCart)&&inCart>=0;
  const remaining=choice&&existingValid?Math.max(0,choice.quantity-inCart):0;
  function add() {
    setError('');
    const count=Number(quantity);
    if(!choice || !Number.isSafeInteger(count) || count<1 || count>remaining){setError('Selecione um produto e uma quantidade inteira dentro do estoque disponível.');return;}
    setCart(old=>old.some(l=>l.productId===choice.id)?old.map(l=>l.productId===choice.id?{...l,quantity:(Number.isSafeInteger(l.quantity)?l.quantity:0)+count}:l):[...old,{productId:choice.id,quantity:count}]);
    setQuantity('1');setSelected('');
  }
  function confirm(e){
    e.preventDefault();setError('');
    if(!cart.length||invalid||!totalValid||!payment){setError('Revise os itens, quantidades, total e forma de pagamento.');return;}
    try {
      onSave({payment,items:lines.map(l=>({productId:l.productId,quantity:l.quantity,expectedUnitCents:cents(l.product.price)}))});
      setCart([]);setPayment('');setSelected('');setQuantity('1');setQuery('');
    } catch(err){setError(err.message);}
  }
  return <section className="panel sales-register"><div className="sales-section-heading"><div><h2>Nova venda</h2><p className="muted">Selecione produtos, revise o carrinho e registre o pagamento.</p></div><span className="sales-live"><span/> Estoque integrado</span></div>
    <div className="sales-add"><label className="sales-search-label">Pesquisar produto<span className="product-search"><Search size={17}/><input placeholder="Nome ou código" value={query} onChange={e=>{setQuery(e.target.value);setSelected('');}}/></span></label>
      <label>Produto<select value={selected} onChange={e=>{setSelected(e.target.value);setQuantity('1');}}><option value="">Selecione um produto</option>{available.map(p=><option key={p.id} value={p.id}>{p.code} — {p.name} ({p.quantity} un.)</option>)}</select></label>
      <label>Quantidade<input type="number" min="1" max={Math.max(1,remaining)} step="1" value={quantity} onChange={e=>setQuantity(e.target.value)}/></label>
      <button type="button" className="primary-button" disabled={!choice||remaining<=0} onClick={add}><Plus size={18}/> Adicionar</button></div>
    {choice&&<p className="muted sales-availability">Preço unitário: {money(choice.price)} · Disponível para adicionar: {remaining} un.</p>}
    {!available.length&&<p className="muted sales-availability">Nenhum produto com saldo encontrado. Consulte o módulo Estoque.</p>}
    <form onSubmit={confirm} noValidate>
      <div className="sales-workspace"><div className="sales-cart"><h3><ShoppingCart size={18}/> Carrinho <span>{cart.length} {cart.length===1?'item':'itens'}</span></h3>
        {lines.length?<TableScroll><table className="products-table sales-cart-table"><thead><tr>{['Produto','Valor unitário','Quantidade','Subtotal','Ações'].map(h=><th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{lines.map(l=><tr key={l.productId}><td><strong>{l.product?.name??'Produto indisponível'}</strong><small>{l.product?.code??l.productId} · Saldo: {l.product?.quantity??0} un.</small></td><td>{l.product?money(l.product.price):'—'}</td><td><input type="number" aria-label={`Quantidade de ${l.product?.name??l.productId}`} min="1" max={l.product?.quantity??0} step="1" value={l.quantity} onChange={e=>{const raw=e.target.value;setCart(old=>old.map(i=>i.productId===l.productId?{...i,quantity:raw===''?'':Number(raw)}:i));}}/>{(!Number.isSafeInteger(l.quantity)||l.quantity<1||l.quantity>(l.product?.quantity??0))&&<small className="sales-invalid">Quantidade inválida</small>}</td><td>{l.product&&Number.isSafeInteger(l.quantity)&&l.quantity>0?money(cents(l.product.price)*l.quantity/100):'—'}</td><td><button type="button" className="icon-button danger-button" aria-label={`Remover ${l.product?.name??l.productId}`} onClick={()=>setCart(old=>old.filter(i=>i.productId!==l.productId))}><Trash2 size={17}/></button></td></tr>)}</tbody></table></TableScroll>:<div className="product-empty"><ShoppingCart size={32}/><strong>Carrinho vazio</strong><p className="muted">Adicione produtos para iniciar a venda.</p></div>}
        {lines.length>0&&<button type="button" className="sales-text-button" onClick={()=>{setCart([]);setError('');}}>Limpar carrinho</button>}
      </div><aside className="sales-checkout"><h3>Resumo da venda</h3><div className="sales-summary-line"><span>Unidades</span><strong>{lines.reduce((sum,l)=>sum+(Number.isSafeInteger(l.quantity)&&l.quantity>0?l.quantity:0),0)}</strong></div><div className="sales-total" aria-live="polite"><span>Total a receber</span><strong>{Number.isSafeInteger(total)?money(total/100):'—'}</strong></div><label>Forma de pagamento<select value={payment} onChange={e=>setPayment(e.target.value)}><option value="">Selecione</option>{paymentMethods.map(method=><option key={method}>{method}</option>)}</select></label><button type="submit" className="primary-button" disabled={!lines.length||invalid||!totalValid||!payment}><CheckCircle size={18}/> Confirmar venda</button><small>O estoque será baixado automaticamente ao confirmar. Não há cobrança real.</small></aside></div>
      {total>MAX_SALE_CENTS&&<p className="form-error" role="alert">O total ultrapassa o limite permitido.</p>}
      {error&&<p className="form-error" role="alert">{error}</p>}
    </form></section>;
}
