import TableScroll from '../../components/UI/TableScroll';
import {DollarSign,ShoppingCart,Package,AlertTriangle} from 'lucide-react';
import {AreaChart,Area,CartesianGrid,XAxis,YAxis,Tooltip,ResponsiveContainer} from 'recharts';
import StatCard from '../../components/StatCard/StatCard';
import {money} from '../../data/mockData';
import {monthlySummary,saleTotal,saleCode,formatSaleDate} from '../../utils/sales.js';
import './Dashboard.css';
import {useStore} from '../../hooks/useStore';
import {isLowStock} from '../../utils/products.js';
export default function Dashboard(){
 const {products,sales}=useStore(), now=new Date(), low=products.filter(isLowStock);
 const {revenue,count,chart,ranking,recent}=monthlySummary(sales,products,now);
 return <div className="dashboard"><div><h1>Dashboard</h1><p className="muted">Visão geral da sua loja · {now.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})}</p></div>
 <div className="stats"><StatCard label="Faturamento mensal" value={money(revenue)} icon={DollarSign}/><StatCard label="Vendas no mês" value={count} icon={ShoppingCart}/><StatCard label="Produtos cadastrados" value={products.length} icon={Package}/><StatCard label="Estoque baixo" value={low.length} icon={AlertTriangle} warning/></div>
 <div className="dashboard-grid"><section className="panel"><h2>Faturamento diário do mês</h2><div className="chart"><ResponsiveContainer width="100%" height="100%"><AreaChart accessibilityLayer data={chart} margin={{left:0,right:12,top:15}}><defs><linearGradient id="revenue" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2563eb" stopOpacity={.25}/><stop offset="100%" stopColor="#2563eb" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0"/><XAxis dataKey="day" minTickGap={12}/><YAxis width={75} tickFormatter={v=>`R$ ${v}`}/><Tooltip formatter={v=>[money(v),'Faturamento']}/><Area type="monotone" dataKey="total" stroke="#2563eb" strokeWidth={2} fill="url(#revenue)"/></AreaChart></ResponsiveContainer></div><details className="chart-data"><summary>Consultar valores por dia</summary><TableScroll label="Faturamento diário"><table><thead><tr><th scope="col">Dia</th><th scope="col">Faturamento</th></tr></thead><tbody>{chart.map(d=><tr key={d.day}><td>{d.day}</td><td>{money(d.total)}</td></tr>)}</tbody></table></TableScroll></details></section>
 <section className="panel"><h2>Produtos mais vendidos no mês</h2>{!ranking.length&&<p className="muted">Nenhuma venda neste mês.</p>}{ranking.slice(0,5).map(p=><div className="item" key={p.id}><span>{p.name}</span><strong>{p.sold} un.</strong></div>)}</section>
 <section className="panel"><h2>Últimas vendas</h2><TableScroll label="Últimas vendas"><table><thead><tr><th scope="col">Venda</th><th scope="col">Data</th><th scope="col">Pagamento</th><th scope="col">Total</th></tr></thead><tbody>{recent.map(s=><tr key={s.id}><td>{saleCode(s)}</td><td>{formatSaleDate(s)}</td><td>{s.payment}</td><td>{money(saleTotal(s))}</td></tr>)}</tbody></table></TableScroll>{!recent.length&&<p className="muted">Nenhuma venda registrada.</p>}</section>
 <section className="panel"><h2>Estoque baixo</h2>{!low.length&&<p className="muted">Nenhum alerta de estoque.</p>}{low.map(p=><div className="item" key={p.id}><div>{p.name}<small>Mínimo: {p.minStock} un.</small></div><span className="alert">{p.quantity} un.</span></div>)}</section></div></div>
}
