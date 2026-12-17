import {stockStatus,isLowStock} from '../../utils/products.js';
export default function StockBadge({product}){return <span className={`stock-badge ${product.quantity===0?'empty':isLowStock(product)?'low':'normal'}`}>{stockStatus(product)}</span>;}
