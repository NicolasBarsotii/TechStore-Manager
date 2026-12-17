import {useContext} from 'react';
import {StoreContext} from '../contexts/StoreContext';
export function useStore(){const store=useContext(StoreContext);if(!store)throw Error('StoreProvider ausente');return store;}
