import {normalizeText as normalize} from '../../utils/text.js';
import EmptyState from '../../components/UI/EmptyState';
import StockBadge from '../../components/UI/StockBadge';
import TableScroll from '../../components/UI/TableScroll';
import {useState} from 'react';
import {Plus,Search,Pencil,Trash2,Package} from 'lucide-react';
import {useStore} from '../../hooks/useStore';
import {categories,hasHistory} from '../../utils/products.js';
import {money} from '../../data/mockData.js';
import Modal from '../../components/Modal/Modal';
import ProductForm from './ProductForm';
import './Products.css';

export default function Products(){const store=useStore();const {products,dispatch}=store;const [query,setQuery]=useState(''),[category,setCategory]=useState(''),[modal,setModal]=useState(null),[error,setError]=useState('');
 const filtered=products.filter(p=>(!category||p.category===category)&&normalize(p.name+' '+p.code).includes(normalize(query.trim())));
 const close=()=>{setModal(null);setError('');};
 function save(values){dispatch({type:modal.product?'edit':'create',id:modal.product?.id,newId:globalThis.crypto?.randomUUID?.()??`p-${Date.now()}-${Math.random().toString(36).slice(2)}`,date:new Date().toISOString(),values});close();}
 return <div className="products-page"><div className="products-heading"><div><h1>Produtos</h1><p className="muted">Gerencie o catálogo da sua loja.</p></div><button className="primary-button" onClick={()=>{setModal({type:'form'});}}><Plus size={18}/> Novo produto</button></div>
 
 <section className="panel"><div className="product-toolbar"><label className="product-search"><Search size={18}/><input aria-label="Pesquisar produtos" placeholder="Pesquisar por nome ou código" value={query} onChange={e=>setQuery(e.target.value)}/></label><select aria-label="Filtrar por categoria" value={category} onChange={e=>setCategory(e.target.value)}><option value="">Todas as categorias</option>{categories.map(c=><option key={c}>{c}</option>)}</select></div><TableScroll><table className="products-table"><thead><tr>{['Código','Produto','Categoria','Preço','Quantidade','Mínimo','Status','Ações'].map(h=><th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{filtered.map(p=><tr key={p.id}><td>{p.code}</td><td><strong>{p.name}</strong></td><td>{p.category}</td><td>{money(p.price)}</td><td>{p.quantity}</td><td>{p.minStock}</td><td><StockBadge product={p}/></td><td><div className="product-actions"><button className="icon-button" aria-label={'Editar '+p.name} onClick={()=>{setModal({type:'form',product:p});}}><Pencil size={17}/></button><button className="icon-button danger-button" aria-label={'Excluir '+p.name} title={hasHistory(store,p.id)?'Produto possui histórico':'Excluir produto'} disabled={hasHistory(store,p.id)} onClick={()=>{setModal({type:'delete',product:p});}}><Trash2 size={17}/></button></div></td></tr>)}</tbody></table></TableScroll>{!filtered.length&&<EmptyState icon={Package} title="Nenhum produto encontrado" description="Cadastre um produto ou altere os filtros."/>}<p className="muted product-count">{filtered.length} de {products.length} produtos</p></section>
 {modal&&<Modal title={modal.type==='delete'?'Excluir produto':modal.product?'Editar produto':'Novo produto'} onClose={close}>{modal.type==='form'?<ProductForm product={modal.product} onSave={save} onClose={close}/>:<><p>Deseja excluir <strong>{modal.product.name}</strong>? Esta ação não pode ser desfeita.</p>{error&&<p role="alert" className="form-error">{error}</p>}<div className="form-actions"><button className="secondary-button" onClick={close}>Cancelar</button><button className="delete-button" onClick={()=>{try{dispatch({type:'delete',id:modal.product.id});close();}catch(e){setError(e.message);}}}>Excluir produto</button></div></>}</Modal>}</div>
}
