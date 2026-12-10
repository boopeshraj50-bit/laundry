import { useState } from 'react';
import api from '../services/api';

const SERVICES = ['Wash', 'Wash & Iron', 'Dry Clean', 'Iron'];

export default function OrderForm({ onCreated }) {
  const [form, setForm] = useState({ service: 'Wash', quantity: 1, pickupDate: '', notes: '' });
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMsg('');
    try {
      await api.post('/orders', { ...form, quantity: Number(form.quantity) });
      setMsg('Order placed successfully!');
      setForm({ service: 'Wash', quantity: 1, pickupDate: '', notes: '' });
      await onCreated();
    } catch (error) {
      setMsg(error.response?.data?.message || 'Unable to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="card" onSubmit={submit}>
      <h3>New Laundry Order</h3>
      <select name="service" value={form.service} onChange={change}>
        {SERVICES.map((service) => <option key={service}>{service}</option>)}
      </select>
      <input name="quantity" type="number" min="1" step="1" value={form.quantity} onChange={change} required />
      <input name="pickupDate" type="date" value={form.pickupDate} onChange={change} />
      <input name="notes" placeholder="Notes (optional)" value={form.notes} onChange={change} maxLength="500" />
      <button disabled={loading}>{loading ? 'Placing order...' : 'Place Order'}</button>
      {msg && <p className="msg" role="status">{msg}</p>}
    </form>
  );
}
