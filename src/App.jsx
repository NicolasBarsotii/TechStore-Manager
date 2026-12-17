import {Routes,Route,Link} from 'react-router-dom';
import {StoreProvider} from './contexts/StoreContext';
import ToastProvider from './components/Toast/ToastProvider';
import MainLayout from './layouts/MainLayout';
import Dashboard from './pages/Dashboard/Dashboard';
import Products from './pages/Products/Products';
import Inventory from './pages/Inventory/Inventory';
import Sales from './pages/Sales/Sales';
import Reports from './pages/Reports/Reports';
import Settings from './pages/Settings/Settings';
export default function App(){return <ToastProvider><StoreProvider><Routes><Route element={<MainLayout/>}><Route index element={<Dashboard/>}/><Route path="produtos" element={<Products/>}/><Route path="estoque" element={<Inventory/>}/><Route path="vendas" element={<Sales/>}/><Route path="relatorios" element={<Reports/>}/><Route path="configuracoes" element={<Settings/>}/><Route path="*" element={<section className="panel"><h1>Página não encontrada</h1><Link to="/">Voltar ao dashboard</Link></section>}/></Route></Routes></StoreProvider></ToastProvider>}
