import { useState } from 'react';
import api from '../services/api';

const STATUSES = ['Pending', 'Picked Up', 'Washing', 'Ready', 'Delivered'];

export default function OrderList({ orders, isAdmin, onChange }) {
  const [actionError, setActionError] = useState('');
  const [busyId, setBusyId] = useState('');

  const runAction = async (id, action) => {
    setBusyId(id);
    setActionError('');
    try {
      await action();
      await onChange();
    } catch (error) {
      setActionError(error.response?.data?.message || 'The order action failed. Please try again.');
    } finally {
      setBusyId('');
    }
  };

  const setStatus = (id, status) => runAction(id, () => api.patch(`/orders/${id}/status`, { status }));
  const del = (id) => {
    if (window.confirm('Delete this order?')) runAction(id, () => api.delete(`/orders/${id}`));
  };
  const edit = (order) => {
    const quantity = window.prompt('New quantity', order.quantity);
    if (quantity === null) return;
    const parsedQuantity = Number(quantity);
    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
      setActionError('Quantity must be a positive whole number.');
      return;
    }
    const id = order.id || order._id;
    runAction(id, () => api.put(`/orders/${id}`, { quantity: parsedQuantity }));
  };

  if (!orders.length) return <p>No orders yet.</p>;

  return (
    <>
      {actionError && <p className="msg" role="alert">{actionError}</p>}
      <table>
        <thead>
          <tr><th>ID</th>{isAdmin && <th>Customer</th>}<th>Service</th><th>Qty</th><th>Price</th><th>Pickup</th><th>Status</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id || order._id}>
              <td>{String(order.id || order._id).slice(-5)}</td>
              {isAdmin && <td>{order.customer}</td>}
              <td>{order.service}</td>
              <td>{order.quantity}</td>
              <td>₹{order.price}</td>
              <td>{order.pickupDate || '-'}</td>
              <td>
                {isAdmin ? (
                  <select value={order.status} disabled={busyId === (order.id || order._id)} onChange={(event) => setStatus(order.id || order._id, event.target.value)}>
                    {STATUSES.map((status) => <option key={status}>{status}</option>)}
                  </select>
                ) : <span className="badge">{order.status}</span>}
              </td>
              <td>
                {isAdmin && <button className="sm" disabled={busyId === (order.id || order._id)} onClick={() => edit(order)}>Edit</button>}
                {(isAdmin || order.status === 'Pending') && <button className="sm red" disabled={busyId === (order.id || order._id)} onClick={() => del(order.id || order._id)}>Delete</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
