import {createContext,useState,useRef,useEffect} from 'react';
import {KEY,decodeStore,saveStore} from '../services/storage.js';
import {commitStore} from '../utils/store.js';
import {restoreStore,validateStore} from '../utils/backup.js';
import {useToast} from '../components/Toast/ToastProvider';
export const StoreContext=createContext(null);
const empty={products:[],sales:[],movements:[]};
function read(){
 let raw;
 try {raw=window.localStorage.getItem(KEY);return {state:validateStore(decodeStore(raw)),raw,error:''};}
 catch {return {state:empty,raw,error:'Não foi possível ler ou validar os dados locais. Restaure um backup válido ou verifique o armazenamento antes de continuar.'};}
}
const success={create:'Produto cadastrado.',edit:'Produto atualizado.',delete:'Produto excluído.',stock:'Movimentação registrada.',sale:'Venda registrada. Estoque e faturamento atualizados.'};
export function StoreProvider({children}){
 const notify=useToast();const [initial]=useState(read);const [state,setState]=useState(initial.state),[error,setError]=useState(initial.error),[stale,setStale]=useState(false);const latest=useRef(state),rawRef=useRef(initial.raw);
 useEffect(()=>{
  const listener=e=>{if(e.storageArea===window.localStorage&&(e.key===KEY||e.key===null))setStale(true);};
  window.addEventListener('storage',listener);
  // Persist the initial demo once after mount; never overwrite another tab's existing data.
  if(rawRef.current===null&&!initial.error){try{if(window.localStorage.getItem(KEY)!==null)setStale(true);else{saveStore(window.localStorage,latest.current);rawRef.current=JSON.stringify(latest.current);}}catch{setError('Não foi possível salvar a base demonstrativa. Verifique o armazenamento do navegador e recarregue a página.');}}
  return()=>window.removeEventListener('storage',listener);
 },[initial]);
 function ensureCurrent(allowRecovery=false){
  if(error&&!allowRecovery)throw Error(error);
  if(stale|| (rawRef.current!==undefined&&window.localStorage.getItem(KEY)!==rawRef.current)){setStale(true);throw Error('Os dados foram alterados em outra aba. Recarregue a página antes de continuar.');}
 }
 function publish(next){latest.current=next;rawRef.current=JSON.stringify(next);setState(next);}
 function dispatch(action){try{ensureCurrent();const next=commitStore(window.localStorage,latest.current,action,(storage,value)=>saveStore(storage,validateStore(value)));publish(next);notify(success[action.type]??'Operação concluída.');}catch(err){notify(err.message,'error');throw err;}}
 function restore(data){try{ensureCurrent(true);const next=restoreStore(window.localStorage,data,saveStore);publish(next);setError('');setStale(false);notify('Backup restaurado com sucesso.');}catch(err){notify(err.message,'error');throw err;}}
 return <StoreContext.Provider value={{...state,dispatch,restore,error,stale}}>{children}</StoreContext.Provider>;
}
