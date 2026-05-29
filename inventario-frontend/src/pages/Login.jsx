import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Package, Eye, EyeOff, Sun, Moon } from 'lucide-react';

// Pequeño componente para cambiar el tema
export const ThemeToggle = () => {
  const [theme, setTheme] = React.useState(localStorage.getItem('theme') || 'dark');

  React.useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  return (
    <button 
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} 
      className="btn" 
      style={{ 
        background: 'var(--glass-bg)', 
        border: '1px solid var(--border-color)', 
        color: 'var(--text-main)',
        padding: '0.5rem',
        borderRadius: '50%'
      }}
      title="Cambiar tema"
    >
      {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );
};

const Login = () => {
  const [email, setEmail] = useState('admin@inventario.com');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, password);
    
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message || 'Error al iniciar sesión');
    }
    
    setLoading(false);
  };

  return (
    <div className="flex h-screen items-center justify-center w-full" style={{ background: 'var(--bg-color)', position: 'relative' }}>
      
      <div style={{ position: 'absolute', top: '1rem', right: '1rem' }}>
        <ThemeToggle />
      </div>

      <div className="glass animate-slide-up" style={{
        width: '100%', maxWidth: '400px', padding: '2.5rem', zIndex: 1,
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
      }}>
        <div className="flex flex-col items-center mb-8">
          <div style={{
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
            padding: '1rem', borderRadius: '50%', marginBottom: '1rem'
          }}>
            <Package size={32} color="white" />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.25rem' }}>Sistema de Inventario</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Ingresa tus credenciales para continuar</p>
        </div>

        {error && (
          <div className="badge badge-danger mb-4 text-center block w-full py-2" style={{ borderRadius: '8px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="email">Correo Electrónico</label>
            <input 
              type="email" 
              id="email" 
              className="input-control" 
              placeholder="admin@inventario.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          
          <div className="input-group" style={{ marginBottom: '1.5rem', position: 'relative' }}>
          <label>Contraseña</label>
          <input 
            type={showPassword ? "text" : "password"} 
            className="input-control" 
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ paddingRight: '2.5rem' }}
          />
          <button 
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            style={{
              position: 'absolute',
              right: '0.75rem',
              top: '2.2rem',
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer'
            }}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
          
          <button 
            type="submit" 
            className="btn btn-primary w-full" 
            style={{ padding: '0.75rem', fontSize: '1rem' }}
            disabled={loading}
          >
            {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
            Modo desarrollo: <br/> email: admin@inventario.com | pass: admin123
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
