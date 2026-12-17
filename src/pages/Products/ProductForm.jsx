import {useState} from 'react';
import {categories} from '../../utils/products.js';
export default function ProductForm({product,onSave,onClose}){
 const [form,setForm]=useState(product??{code:'',name:'',category:'',price:'',quantity:'0',minStock:'0'});const [error,setError]=useState('');
 const field=(name)=>({name,value:form[name],onChange:e=>setForm({...form,[name]:e.target.value})});
 return <form className="product-form" onSubmit={e=>{e.preventDefault();try{onSave(form);}catch(err){setError(err.message);}}}>
 <label>Código<input {...field('code')} required maxLength={30} placeholder="TEC005"/></label>
 <label>Nome do produto<input {...field('name')} required maxLength={120} placeholder="Nome do produto"/></label>
 <label>Categoria<select {...field('category')} required><option value="">Selecione</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
 <label>Preço de venda (R$)<input {...field('price')} type="number" min="0.01" step="0.01" required/></label>
 <label>{product?'Quantidade atual':'Quantidade inicial'}<input {...field('quantity')} type="number" min="0" step="1" required disabled={!!product}/></label>
 <label>Estoque mínimo<input {...field('minStock')} type="number" min="0" step="1" required/></label>
 {product&&<p className="muted form-wide">Para alterar a quantidade, registre uma movimentação no módulo Estoque.</p>}
 {error&&<p role="alert" className="form-error form-wide">{error}</p>}
 <div className="form-actions form-wide"><button type="button" className="secondary-button" onClick={onClose}>Cancelar</button><button className="primary-button" type="submit">Salvar produto</button></div></form>
}
