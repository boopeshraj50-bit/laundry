import { useEffect, useState } from 'react';
import api from '../services/api';

export default function OrderForm({ onCreated }) {
  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [serviceError, setServiceError] = useState('');
  const [form, setForm] = useState({ service: '', quantity: 1, pickupDate: '', notes: '' });
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadServices = async () => {
      try {
        const { data } = await api.get('/services');
        const availableServices = Array.isArray(data) ? data : [];
        setServices(availableServices);
        setForm((current) => ({ ...current, service: current.service || availableServices[0]?.name || '' }));
      } catch (error) {
        setServiceError(error.response?.data?.message || 'Unable to load laundry services.');
      } finally {
        setServicesLoading(false);
      }
    };
    loadServices();
  }, []);

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMsg('');
    try {
      await api.post('/orders', { ...form, quantity: Number(form.quantity) });
      setMsg('Order placed successfully!');
      setForm((current) => ({ ...current, quantity: 1, pickupDate: '', notes: '' }));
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
      <select name="service" value={form.service} onChange={change} disabled={servicesLoading || !services.length}>
        {services.map((service) => <option key={service.id} value={service.name}>{service.name} - ₹{service.price}</option>)}
      </select>
      <input name="quantity" type="number" min="1" step="1" value={form.quantity} onChange={change} required />
      <input name="pickupDate" type="date" value={form.pickupDate} onChange={change} />
      <input name="notes" placeholder="Notes (optional)" value={form.notes} onChange={change} maxLength="500" />
      <button disabled={loading || servicesLoading || !services.length}>{loading ? 'Placing order...' : 'Place Order'}</button>
      {servicesLoading && <p>Loading services...</p>}
      {serviceError && <p className="msg" role="alert">{serviceError}</p>}
      {!servicesLoading && !serviceError && !services.length && <p className="msg" role="alert">No laundry services are currently available.</p>}
      {msg && <p className="msg" role="status">{msg}</p>}
    </form>
  );
}
