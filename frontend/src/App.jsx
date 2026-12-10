import { useState } from 'react';
import Auth from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState(readStoredUser);

  const login = (token, nextUser) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <div className="container">
      <header>
        <h2>🧺 Laundry Service</h2>
        {user && (
          <span>
            {user.name} ({user.role}) <button onClick={logout}>Logout</button>
          </span>
        )}
      </header>
      {user ? <Dashboard user={user} /> : <Auth onLogin={login} />}
    </div>
  );
}
