import {useState} from 'react';
import {movementLabels, movementReasons, MAX_STOCK} from '../../utils/inventory.js';

export default function MovementForm({products, initialDirection, initialProductId = '', onSave, onClose}) {
  const [direction, setDirection] = useState(initialDirection);
  const [productId, setProductId] = useState(initialProductId);
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const product = products.find(p => p.id === productId);
  const amount = Number(quantity);
  const validAmount = quantity !== '' && Number.isSafeInteger(amount) && amount > 0 && amount <= MAX_STOCK;
  const after = product && validAmount ? product.quantity + (direction === 'in' ? amount : -amount) : null;
  const insufficient = after !== null && after < 0;
  const overflow = after !== null && after > MAX_STOCK;
  function submit(e) {
    e.preventDefault(); setError('');
    try { onSave({productId, direction, quantity, reason, note}); }
    catch (err) { setError(err.message); }
  }
  return <form className="product-form inventory-form" onSubmit={submit}>
    <label className="form-wide">Produto<select required value={productId} onChange={e=>{setProductId(e.target.value);setError('');}}><option value="">Selecione um produto</option>{products.map(p=><option key={p.id} value={p.id}>{p.code} — {p.name} ({p.quantity} un.)</option>)}</select></label>
    <label>Tipo<select value={direction} onChange={e=>{setDirection(e.target.value);setReason('');setError('');}}>{Object.entries(movementLabels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
    <label>Quantidade<input type="number" min="1" step="1" max={MAX_STOCK} required value={quantity} onChange={e=>{setQuantity(e.target.value);setError('');}} placeholder="0"/></label>
    {product&&<div className="inventory-preview form-wide" aria-live="polite"><div><span>Saldo atual</span><strong>{product.quantity} un.</strong></div><div><span>Saldo após movimentação</span><strong className={insufficient||overflow?'inventory-negative':''}>{after===null?'—':`${after} un.`}</strong></div></div>}
    {(insufficient||overflow)&&<p role="alert" className="form-error form-wide">{insufficient?'A saída ultrapassa o estoque disponível.':'O saldo ultrapassa o limite permitido.'}</p>}
    <label className="form-wide">Motivo<select required value={reason} onChange={e=>setReason(e.target.value)}><option value="">Selecione o motivo</option>{movementReasons[direction].map(r=><option key={r}>{r}</option>)}</select></label>
    <label className="form-wide">Observação (opcional)<textarea rows="3" maxLength="300" value={note} onChange={e=>setNote(e.target.value)} placeholder="Detalhes da movimentação"/></label>
    <p className="muted form-wide">Data e hora registradas automaticamente. A movimentação será mantida no histórico.</p>
    {error&&<p role="alert" className="form-error form-wide">{error}</p>}
    <div className="form-actions form-wide"><button type="button" className="secondary-button" onClick={onClose}>Cancelar</button><button type="submit" className="primary-button" disabled={insufficient||overflow}>Confirmar {movementLabels[direction].toLowerCase()}</button></div>
  </form>;
}
