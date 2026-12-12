import { useState } from 'react';
import api from '../services/api';

export default function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMsg('');
    try {
      if (isLogin) {
        const { data } = await api.post('/auth/login', { email: form.email, password: form.password });
        onLogin(data.token, data.user);
      } else {
        await api.post('/auth/register', form);
        setMsg('Registration successful. Please log in.');
        setIsLogin(true);
        setForm((current) => ({ ...current, password: '' }));
      }
    } catch (error) {
      setMsg(error.response?.data?.message || (error.code === 'ECONNABORTED' ? 'The server took too long to respond.' : 'Unable to reach the API. Check the production API URL and backend CORS allowed origin.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="card" onSubmit={submit}>
      <h3>{isLogin ? 'Login' : 'Register'}</h3>
      {!isLogin && <input name="name" placeholder="Name" value={form.name} onChange={change} minLength="2" required />}
      <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} required />
      <input name="password" type="password" placeholder="Password (minimum 8 characters)" value={form.password} onChange={change} minLength="8" required />
      <button disabled={loading}>{loading ? 'Please wait...' : isLogin ? 'Login' : 'Register'}</button>
      {msg && <p className="msg" role="status">{msg}</p>}
      <p className="auth-hint">Admin access is assigned only to the email configured as <code>ADMIN_EMAIL</code> by the app owner. Register that email, then log in with the password you set.</p>
      <p className="link" role="button" tabIndex={0} onClick={() => { setIsLogin(!isLogin); setMsg(''); }} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') setIsLogin(!isLogin); }}>
        {isLogin ? 'New user? Register' : 'Have an account? Login'}
      </p>
    </form>
  );
}
