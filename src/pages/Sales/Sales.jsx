import EmptyState from '../../components/UI/EmptyState';
import TableScroll from '../../components/UI/TableScroll';
import {useState} from 'react';
import {Receipt,Search,Eye,DollarSign,ShoppingCart,Wallet} from 'lucide-react';
import {useStore} from '../../hooks/useStore';
import {money} from '../../data/mockData.js';
import {saleTotal,saleTotalCents,saleCode,formatSaleDate,filterSales,itemName,paymentMethods,cents,monthlySummary} from '../../utils/sales.js';
import StatCard from '../../components/StatCard/StatCard';
import Modal from '../../components/Modal/Modal';
import SaleForm from './SaleForm';
import './Sales.css';
const emptyFilters={query:'',payment:'',start:'',end:''};
export default function Sales(){
  const {products,sales,dispatch}=useStore();
  const [filters,setFilters]=useState(emptyFilters),[detail,setDetail]=useState(null);
  const invalidPeriod=filters.start&&filters.end&&filters.start>filters.end;
  const visible=invalidPeriod?[]:filterSales(sales,products,filters);
  const periodTotal=visible.reduce((sum,s)=>sum+saleTotalCents(s),0)/100;
  const month=monthlySummary(sales,products);
  const field=name=>({value:filters[name],onChange:e=>setFilters(old=>({...old,[name]:e.target.value}))});
  function save(values){
    const id=globalThis.crypto?.randomUUID?.()??`s-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    dispatch({type:'sale',newId:id,date:new Date().toISOString(),values});
    
    setFilters(emptyFilters);
  }
  return <div className="sales-page"><div className="products-heading"><div><h1>Vendas</h1><p className="muted">Registre vendas e acompanhe as transações da sua loja.</p></div></div>
    
    <div className="stats sales-stats"><StatCard label="Faturamento do mês" value={money(month.revenue)} icon={DollarSign}/><StatCard label="Vendas no mês" value={month.count} icon={ShoppingCart}/><StatCard label="Ticket médio do mês" value={money(month.count?month.revenue/month.count:0)} icon={Wallet}/></div>
    <SaleForm products={products} onSave={save}/>
    <section className="panel"><div className="sales-section-heading"><div><h2>Histórico de vendas</h2><p className="muted">Consulte os registros e os itens de cada transação.</p></div><button className="secondary-button" onClick={()=>setFilters(emptyFilters)}>Limpar filtros</button></div>
    <div className="sales-filters"><label>Buscar venda<span className="product-search"><Search size={17}/><input placeholder="Número, nome ou código" {...field('query')}/></span></label><label>Pagamento<select {...field('payment')}><option value="">Todos os pagamentos</option>{[...new Set([...paymentMethods,...sales.map(s=>s.payment).filter(Boolean)])].map(p=><option key={p}>{p}</option>)}</select></label><label>Data inicial<input type="date" {...field('start')}/></label><label>Data final<input type="date" {...field('end')}/></label></div>
    {invalidPeriod&&<p className="form-error" role="alert">A data inicial não pode ser posterior à final.</p>}
    <TableScroll><table className="products-table"><thead><tr>{['Venda','Data e hora','Unidades','Pagamento','Total','Detalhes'].map(h=><th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{visible.map(s=><tr key={s.id}><td><strong>{saleCode(s)}</strong></td><td>{formatSaleDate(s)}</td><td>{s.items.reduce((n,i)=>n+i.quantity,0)}</td><td>{s.payment??'Não informado'}</td><td><strong>{money(saleTotal(s))}</strong></td><td><button className="icon-button" onClick={()=>setDetail(s)} aria-label={`Detalhes da venda ${saleCode(s)}`}><Eye size={18}/></button></td></tr>)}</tbody></table></TableScroll>
    {!visible.length&&!invalidPeriod&&<EmptyState icon={Receipt} title="Nenhuma venda encontrada" description="Registre uma venda ou altere os filtros."/>}
    <div className="sales-history-footer"><span className="muted">{visible.length} de {sales.length} vendas</span><strong>Total filtrado: {money(periodTotal)}</strong></div></section>
    {detail&&<Modal title={`Detalhes da venda ${saleCode(detail)}`} onClose={()=>setDetail(null)}><div className="sales-detail"><p className="muted">{formatSaleDate(detail)} · {detail.payment??'Não informado'}</p>{!detail.date&&<p className="muted">Registro demonstrativo anterior; nomes sem snapshot refletem o catálogo atual.</p>}<TableScroll><table className="products-table"><thead><tr><th scope="col">Produto</th><th scope="col">Qtd.</th><th scope="col">Unitário</th><th scope="col">Subtotal</th></tr></thead><tbody>{detail.items.map((i,index)=><tr key={`${i.productId}-${index}`}><td>{itemName(i,products)}</td><td>{i.quantity}</td><td>{money(i.unitPrice)}</td><td>{money(cents(i.unitPrice)*i.quantity/100)}</td></tr>)}</tbody></table></TableScroll><div className="sales-total"><span>Total da venda</span><strong>{money(saleTotal(detail))}</strong></div><button className="secondary-button" onClick={()=>setDetail(null)}>Fechar</button></div></Modal>}
  </div>;
}
