import {normalizeText as normalize} from '../../utils/text.js';
import EmptyState from '../../components/UI/EmptyState';
import StockBadge from '../../components/UI/StockBadge';
import TableScroll from '../../components/UI/TableScroll';
import {useState} from 'react';
import {ArrowDownToLine, ArrowUpFromLine, Package, Boxes, AlertTriangle, PackageX, Search, History} from 'lucide-react';
import {useStore} from '../../hooks/useStore';
import {isLowStock} from '../../utils/products.js';
import {inventorySummary, filterMovements, movementLabels} from '../../utils/inventory.js';
import Modal from '../../components/Modal/Modal';
import StatCard from '../../components/StatCard/StatCard';
import MovementForm from './MovementForm';
import './Inventory.css';

const initialFilters = {productId:'', direction:'', start:'', end:''};
const formatDate = value => Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleString('pt-BR',{dateStyle:'short', timeStyle:'short'}) : '—';
const formatNumber = n => n.toLocaleString('pt-BR');
export default function Inventory() {
  const {products, movements, dispatch} = useStore();
  const [query,setQuery] = useState(''), [status,setStatus] = useState('');
  const [filters,setFilters] = useState(initialFilters);
  const [modal,setModal] = useState(null);
  const summary = inventorySummary(products);
  const visibleProducts = products.filter(p => normalize(`${p.name} ${p.code}`).includes(normalize(query.trim())) && (!status || (status==='low'&&isLowStock(p)) || (status==='empty'&&p.quantity===0) || (status==='normal'&&!isLowStock(p))));
  const invalidPeriod = filters.start && filters.end && filters.start > filters.end;
  const visibleMovements = invalidPeriod ? [] : filterMovements(movements, filters);
  const field = name => ({value:filters[name], onChange:e=>setFilters(old=>({...old,[name]:e.target.value}))});
  function open(direction, productId='') {  setModal({direction, productId}); }
  function save(values) {
    dispatch({type:'stock', newId:globalThis.crypto?.randomUUID?.() ?? `m-${Date.now()}-${Math.random().toString(36).slice(2)}`, date:new Date().toISOString(), values});
     setModal(null);
  }
  return <div className="inventory-page">
    <div className="products-heading"><div><h1>Estoque</h1><p className="muted">Acompanhe os saldos e registre movimentações de mercadorias.</p></div><div className="inventory-actions"><button className="secondary-button" disabled={!products.length} onClick={()=>open('out')}><ArrowUpFromLine size={18}/> Registrar saída</button><button className="primary-button" disabled={!products.length} onClick={()=>open('in')}><ArrowDownToLine size={18}/> Registrar entrada</button></div></div>
    
    <div className="stats inventory-stats"><StatCard label="Produtos cadastrados" value={summary.products} icon={Package}/><StatCard label="Unidades em estoque" value={formatNumber(summary.units)} icon={Boxes}/><StatCard label="No mínimo ou abaixo" value={summary.low} icon={AlertTriangle} warning/><StatCard label="Sem estoque" value={summary.empty} icon={PackageX} warning/></div>
    <section className="panel"><h2>Posição de estoque</h2><div className="product-toolbar"><label className="product-search"><Search size={18}/><input aria-label="Pesquisar estoque" placeholder="Pesquisar por nome ou código" value={query} onChange={e=>setQuery(e.target.value)}/></label><select aria-label="Filtrar situação do estoque" value={status} onChange={e=>setStatus(e.target.value)}><option value="">Todas as situações</option><option value="normal">Normal</option><option value="low">No mínimo ou abaixo (inclui zerados)</option><option value="empty">Sem estoque</option></select></div>
    <TableScroll><table className="products-table"><thead><tr>{['Código','Produto','Categoria','Disponível','Mínimo','Status','Ações'].map(h=><th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{visibleProducts.map(p=><tr key={p.id}><td>{p.code}</td><td><strong>{p.name}</strong></td><td>{p.category}</td><td>{formatNumber(p.quantity)} un.</td><td>{formatNumber(p.minStock)} un.</td><td><StockBadge product={p}/></td><td><div className="product-actions"><button className="icon-button inventory-in" title="Registrar entrada" aria-label={`Registrar entrada de ${p.name}`} onClick={()=>open('in',p.id)}><ArrowDownToLine size={18}/></button><button className="icon-button inventory-out" disabled={!p.quantity} title="Registrar saída" aria-label={`Registrar saída de ${p.name}`} onClick={()=>open('out',p.id)}><ArrowUpFromLine size={18}/></button></div></td></tr>)}</tbody></table></TableScroll>
    {!visibleProducts.length&&<EmptyState icon={Package} title="Nenhum produto encontrado" description="Cadastre produtos ou altere os filtros."/>}<p className="muted product-count">{visibleProducts.length} de {products.length} produtos · Alertas incluem saldos zerados.</p></section>
    <section className="panel"><div className="inventory-history-heading"><div><h2>Histórico de movimentações</h2><p className="muted">Entradas, saídas manuais e baixas por venda, da mais recente à mais antiga.</p></div><button className="secondary-button" onClick={()=>setFilters(initialFilters)}>Limpar filtros</button></div>
    <div className="inventory-filters"><label>Produto<select {...field('productId')}><option value="">Todos os produtos</option>{products.map(p=><option key={p.id} value={p.id}>{p.code} — {p.name}</option>)}</select></label><label>Tipo<select {...field('direction')}><option value="">Todos os tipos</option><option value="in">Entrada</option><option value="out">Saída</option></select></label><label>Data inicial<input type="date" {...field('start')}/></label><label>Data final<input type="date" {...field('end')}/></label></div>
    {invalidPeriod&&<p className="form-error" role="alert">A data inicial não pode ser posterior à data final.</p>}
    <TableScroll><table className="products-table"><thead><tr>{['Data e hora','Produto','Tipo','Quantidade','Saldo anterior','Saldo final','Motivo / observação'].map(h=><th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{visibleMovements.map(m=><tr key={m.id}><td>{formatDate(m.date)}</td><td><strong>{m.productName}</strong><small className="inventory-code">{m.productCode}</small></td><td><span className={`movement-badge ${m.direction==='in'?'in':'out'}`}>{movementLabels[m.direction]}</span></td><td className={m.direction==='in'?'inventory-in':'inventory-out'}><strong>{m.direction==='in'?'+':'−'}{formatNumber(m.quantity)}</strong></td><td>{formatNumber(m.before)}</td><td>{formatNumber(m.after)}</td><td className="inventory-note">{m.reason}{m.note&&<small>{m.note}</small>}</td></tr>)}</tbody></table></TableScroll>
    {!visibleMovements.length&&!invalidPeriod&&<div className="product-empty"><History size={32}/><strong>{movements.length?'Nenhuma movimentação encontrada':'Nenhuma movimentação registrada'}</strong><p className="muted">{movements.length?'Altere os filtros para consultar o histórico.':'Registre uma entrada ou saída para começar.'}</p></div>}
    <p className="muted product-count">{visibleMovements.length} de {movements.length} movimentações</p></section>
    {modal&&<Modal title="Registrar movimentação" onClose={()=>setModal(null)}><MovementForm products={products} initialDirection={modal.direction} initialProductId={modal.productId} onSave={save} onClose={()=>setModal(null)}/></Modal>}
  </div>;
}
