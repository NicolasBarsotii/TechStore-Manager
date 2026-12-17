export default function TableScroll({children,label='Tabela de dados'}){return <div className="table-scroll" role="region" aria-label={label} tabIndex={0}>{children}</div>;}
