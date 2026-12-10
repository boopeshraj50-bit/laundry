import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';
import OrderForm from '../components/OrderForm.jsx';
import OrderList from '../components/OrderList.jsx';

export default function Dashboard({ user }) {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setError('');
    try {
      const { data } = await api.get('/orders');
      setOrders(Array.isArray(data) ? data : []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to load orders. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <>
      {user.role === 'customer' && <OrderForm onCreated={load} />}
      <h3>{user.role === 'admin' ? 'All Orders' : 'My Orders'}</h3>
      {loading && <p>Loading...</p>}
      {error && <p className="msg" role="alert">{error}</p>}
      {!loading && !error && <OrderList orders={orders} isAdmin={user.role === 'admin'} onChange={load} />}
    </>
  );
}
