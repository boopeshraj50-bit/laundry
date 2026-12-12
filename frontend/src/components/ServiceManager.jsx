import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';

const EMPTY_FORM = { name: '', price: '', description: '' };

export default function ServiceManager() {
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadServices = useCallback(async () => {
    setError('');
    try {
      const { data } = await api.get('/services');
      setServices(Array.isArray(data) ? data : []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load services. Confirm the backend has been deployed.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadServices(); }, [loadServices]);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId('');
    setError('');
    setMessage('');
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const payload = { ...form, price: Number(form.price) };
      if (editingId) {
        await api.put(`/services/${editingId}`, payload);
        setMessage('Service updated.');
      } else {
        await api.post('/services', payload);
        setMessage('Service added.');
      }
      setForm(EMPTY_FORM);
      setEditingId('');
      await loadServices();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to save the service.');
    } finally {
      setSaving(false);
    }
  };

  const edit = (service) => {
    setError('');
    setMessage('');
    setEditingId(service.id || service._id);
    setForm({
      name: service.name,
      price: String(service.price),
      description: service.description || '',
    });
  };

  const remove = async (service) => {
    if (!window.confirm(`Delete "${service.name}"?`)) return;
    setError('');
    setMessage('');
    try {
      await api.delete(`/services/${service.id || service._id}`);
      setMessage('Service deleted.');
      if (editingId === (service.id || service._id)) resetForm();
      await loadServices();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to delete the service.');
    }
  };

  return (
    <section className="dashboard-panel service-panel">
      <div className="panel-heading">
        <div><h2>Services & pricing</h2><p>Add or update the options customers can order.</p></div>
        <button className="secondary-button" onClick={loadServices} disabled={loading}>Refresh</button>
      </div>

      <form className="service-form" onSubmit={submit}>
        <div className="form-heading">
          <h3>{editingId ? 'Edit service' : 'Add a service'}</h3>
          {editingId && <button type="button" className="text-button" onClick={resetForm}>Cancel edit</button>}
        </div>
        <div className="service-form-grid">
          <label>
            Service name
            <input name="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} maxLength="100" required />
          </label>
          <label>
            Price (₹)
            <input name="price" type="number" min="0.01" step="0.01" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} required />
          </label>
          <label className="description-field">
            Description <span className="optional-label">Optional</span>
            <input name="description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} maxLength="500" />
          </label>
          <button className="form-submit" disabled={saving}>{saving ? 'Saving...' : editingId ? 'Save changes' : 'Add service'}</button>
        </div>
        {error && <p className="msg" role="alert">{error}</p>}
        {message && <p className="success-msg" role="status">{message}</p>}
      </form>

      <div className="service-list-heading"><h3>Available services</h3><span className="record-count">{services.length} listed</span></div>
      {loading && <p>Loading services...</p>}
      {!loading && !error && services.length === 0 && <p>No services found.</p>}
      {!loading && services.length > 0 && (
        <div className="service-list">
          {services.map((service) => (
            <article className="service-row" key={service.id || service._id}>
              <div className="service-info">
                <strong>{service.name}</strong>
                <span>{service.description || 'No description'}</span>
              </div>
              <strong className="service-price">₹{service.price}</strong>
              <div className="service-actions">
                <button className="secondary-button" onClick={() => edit(service)}>Edit</button>
                <button className="delete-button" onClick={() => remove(service)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
