import {useEffect,useId,useRef} from 'react';
import {X} from 'lucide-react';
export default function Modal({title,onClose,children}){
 const ref=useRef(null),id=useId();
 useEffect(()=>{const dialog=ref.current,previous=document.activeElement;dialog.showModal();const target=dialog.querySelector('input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[data-initial-focus]');if(target)target.focus();return()=>{dialog.close();if(previous instanceof HTMLElement&&previous.isConnected)previous.focus();};},[]);
 return <dialog ref={ref} className="product-modal" aria-labelledby={id} onCancel={e=>{e.preventDefault();onClose();}}><div className="modal-heading"><h2 id={id}>{title}</h2><button type="button" className="icon-button" aria-label="Fechar janela" onClick={onClose}><X size={20}/></button></div>{children}</dialog>;
}
