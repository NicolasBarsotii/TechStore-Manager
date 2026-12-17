import './StatCard.css';
export default function StatCard({label,value,icon:Icon,warning=false}){return <article className="stat-card"><div><p>{label}</p><strong>{value}</strong></div><span className={warning?'stat-icon warning':'stat-icon'}><Icon size={22} aria-hidden="true"/></span></article>}
