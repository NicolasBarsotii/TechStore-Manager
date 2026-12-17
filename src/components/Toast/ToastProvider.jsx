import {createContext,useContext,useEffect,useRef,useState,useCallback} from 'react';
import {CheckCircle,AlertCircle,X} from 'lucide-react';
import './Toast.css';
const ToastContext=createContext(null);
export function useToast(){return useContext(ToastContext);}
export default function ToastProvider({children}){
 const [messages,setMessages]=useState([]), timers=useRef(new Map()),sequence=useRef(0);
 const dismiss=useCallback(id=>{clearTimeout(timers.current.get(id));timers.current.delete(id);setMessages(old=>old.filter(m=>m.id!==id));},[]);
 const notify=useCallback((message,type='success')=>{const id=++sequence.current;setMessages(old=>[...old,{id,message,type}]);if(type==='success')timers.current.set(id,setTimeout(()=>dismiss(id),6500));},[dismiss]);
 useEffect(()=>()=>{for(const timer of timers.current.values())clearTimeout(timer);timers.current.clear();},[]);
 return <ToastContext.Provider value={notify}>{children}<div className="toast-stack" aria-label="Notificações"><div role="status" aria-live="polite" aria-atomic="false" className="sr-only">{messages.filter(m=>m.type==='success').map(m=><div key={m.id}>{m.message}</div>)}</div><div role="alert" aria-atomic="false" className="sr-only">{messages.filter(m=>m.type==='error').map(m=><div key={m.id}>{m.message}</div>)}</div>{messages.map(m=><div className={`toast ${m.type}`} key={m.id}>{m.type==='error'?<AlertCircle aria-hidden="true"/>:<CheckCircle aria-hidden="true"/>}<div>{m.message}</div><button type="button" className="icon-button" onClick={()=>dismiss(m.id)} aria-label="Dispensar notificação"><X size={18}/></button></div>)}</div></ToastContext.Provider>;
}
