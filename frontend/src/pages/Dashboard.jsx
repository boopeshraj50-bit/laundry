import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';
import OrderForm from '../components/OrderForm.jsx';
import OrderList from '../components/OrderList.jsx';
import ServiceManager from '../components/ServiceManager.jsx';

export default function Dashboard({ user }) {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState('orders');

  const load = useCallback(async () => {
    setError('');
    try {
      const { data } = await api.get('/orders');
      const responseOrders = Array.isArray(data) ? data : data?.orders;
      if (!Array.isArray(responseOrders)) {
        setOrders([]);
        setError('Received an unexpected response while loading orders.');
        return;
      }
      setOrders(responseOrders);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to load orders. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (user.role === 'admin') {
    const pendingCount = orders.filter((order) => order.status === 'Pending').length;
    const activeCount = orders.filter((order) => ['Picked Up', 'Washing'].includes(order.status)).length;
    const readyCount = orders.filter((order) => order.status === 'Ready').length;
    const orderValue = orders.reduce((total, order) => total + (Number(order.price) || 0), 0);

    return (
      <main className="admin-dashboard">
        <section className="dashboard-intro">
          <div>
            <p className="eyebrow">ADMINISTRATION</p>
            <h1>Dashboard</h1>
            <p>Manage laundry orders and the services you offer.</p>
          </div>
          <button className="secondary-button" onClick={load} disabled={loading}>
            {loading ? 'Refreshing...' : 'Refresh orders'}
          </button>
        </section>

        <section className="stats-grid" aria-label="Order summary">
          <article className="stat-card"><span>Total orders</span><strong>{loading ? '—' : orders.length}</strong></article>
          <article className="stat-card"><span>Pending</span><strong>{loading ? '—' : pendingCount}</strong></article>
          <article className="stat-card"><span>In progress</span><strong>{loading ? '—' : activeCount}</strong></article>
          <article className="stat-card"><span>Ready for delivery</span><strong>{loading ? '—' : readyCount}</strong></article>
          <article className="stat-card"><span>Order value</span><strong>{loading ? '—' : `₹${orderValue}`}</strong></article>
        </section>

        <nav className="dashboard-tabs" aria-label="Admin dashboard sections">
          <button className={activeView === 'orders' ? 'active' : ''} onClick={() => setActiveView('orders')}>Orders</button>
          <button className={activeView === 'services' ? 'active' : ''} onClick={() => setActiveView('services')}>Services</button>
        </nav>

        {error && <p className="msg" role="alert">{error}</p>}
        {activeView === 'orders' ? (
          <section className="dashboard-panel">
            <div className="panel-heading">
              <div><h2>All orders</h2><p>Review and update customer orders.</p></div>
              <span className="record-count">{orders.length} total</span>
            </div>
            {loading && <p>Loading orders...</p>}
            {!loading && !error && <OrderList orders={orders} isAdmin onChange={load} />}
          </section>
        ) : <ServiceManager />}
      </main>
    );
  }

  return (
    <>
      <OrderForm onCreated={load} />
      <h3>My Orders</h3>
      {loading && <p>Loading...</p>}
      {error && <p className="msg" role="alert">{error}</p>}
      {!loading && !error && <OrderList orders={orders} isAdmin={false} onChange={load} />}
    </>
  );
}
