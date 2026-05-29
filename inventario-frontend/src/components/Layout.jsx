import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Package, Tags, ArrowRightLeft, LogOut, Users } from 'lucide-react';
import { ThemeToggle } from '../pages/Login';

const Layout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { path: '/productos', label: 'Productos', icon: <Package size={20} /> },
    { path: '/categorias', label: 'Categorías', icon: <Tags size={20} /> },
    { path: '/movimientos', label: 'Movimientos', icon: <ArrowRightLeft size={20} /> },
  ];

  if (user?.rol === 'ADMIN') {
    navItems.push({ path: '/usuarios', label: 'Usuarios', icon: <Users size={20} /> });
  }

  return (
    <div className="flex h-screen w-full" style={{ background: 'var(--bg-color)' }}>
      {/* Sidebar */}
      <aside className="glass" style={{
        width: '260px',
        borderLeft: 'none', borderTop: 'none', borderBottom: 'none',
        borderRadius: '0',
        display: 'flex', flexDirection: 'column',
        zIndex: 10
      }}>
        <div className="flex items-center gap-3" style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
            padding: '0.5rem', borderRadius: '8px'
          }}>
            <Package size={24} color="white" />
          </div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: '700', margin: 0, background: 'linear-gradient(to right, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Inventario Pro
          </h1>
        </div>

        <div style={{ padding: '1.5rem 1rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.05em', marginBottom: '0.5rem', paddingLeft: '0.5rem' }}>Menu</p>
          
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                style={{
                  display: 'flex', itemsCenter: 'center', gap: '0.75rem',
                  padding: '0.75rem 1rem', borderRadius: 'var(--radius)',
                  color: isActive ? 'white' : 'var(--text-muted)',
                  background: isActive ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                  borderLeft: isActive ? '3px solid var(--primary)' : '3px solid transparent',
                  textDecoration: 'none', transition: 'var(--transition)',
                  fontWeight: isActive ? '600' : '500'
                }}
              >
                {React.cloneElement(item.icon, { color: isActive ? 'var(--primary)' : 'currentColor' })}
                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>

        <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
          <div className="flex items-center gap-3 mb-4">
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '600', color: 'var(--primary)' }}>
              {user?.nombre?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div>
              <p style={{ fontSize: '0.875rem', fontWeight: '600', margin: 0 }}>{user?.nombre || 'Usuario'}</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>
                {user?.rol === 'ADMIN' ? 'Administrador' : 'Usuario Estándar'}
              </p>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
            <div style={{ flex: 1 }}>
              <ThemeToggle />
            </div>
            <button 
              onClick={handleLogout}
              className="btn" 
              style={{ padding: '0.5rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' }}
              title="Cerrar Sesión"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Top Navbar */}
        <header className="glass" style={{ 
          padding: '1rem 2rem', 
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          borderRadius: '0', borderTop: 'none', borderRight: 'none', borderLeft: 'none'
        }}>
          <h2 style={{ fontSize: '1.25rem', margin: 0, fontWeight: '600' }}>
            {navItems.find(i => location.pathname.startsWith(i.path))?.label || 'Dashboard'}
          </h2>
          <div>
            {/* Opcional: Barra de búsqueda o notificaciones */}
          </div>
        </header>

        {/* Page Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '2rem' }}>
          <div className="animate-fade-in" style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Layout;
