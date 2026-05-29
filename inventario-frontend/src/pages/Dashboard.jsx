import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Package, Tags, DollarSign, AlertTriangle, ArrowRightLeft } from 'lucide-react';

const Dashboard = () => {
  const { token } = useAuth();
  const [data, setData] = useState({
    total_productos: 0,
    valor_total: 0,
    total_categorias: 0,
    stock_bajo: [],
    movimientos_recientes: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await fetch('http://localhost/inventario-backend/api/dashboard', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const result = await response.json();
          setData(result);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [token]);

  if (loading) {
    return <div className="flex items-center justify-center h-full"><p>Cargando dashboard...</p></div>;
  }

  const cards = [
    { title: 'Total Productos', value: data.total_productos, icon: <Package size={24} />, color: 'var(--primary)', bg: 'rgba(59, 130, 246, 0.1)' },
    { title: 'Categorías', value: data.total_categorias, icon: <Tags size={24} />, color: 'var(--secondary)', bg: 'rgba(139, 92, 246, 0.1)' },
    { title: 'Valor Inventario', value: `$${Number(data.valor_total).toFixed(2)}`, icon: <DollarSign size={24} />, color: 'var(--success)', bg: 'rgba(16, 185, 129, 0.1)' },
    { title: 'Stock Bajo', value: data.stock_bajo.length, icon: <AlertTriangle size={24} />, color: 'var(--danger)', bg: 'rgba(239, 68, 68, 0.1)' },
  ];

  return (
    <div className="flex-col gap-6" style={{ display: 'flex' }}>
      
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
        {cards.map((card, idx) => (
          <div key={idx} className="glass p-6 animate-slide-up" style={{ padding: '1.5rem', animationDelay: `${idx * 0.1}s` }}>
            <div className="flex items-center gap-4">
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: card.bg, color: card.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {card.icon}
              </div>
              <div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>{card.title}</p>
                <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: 0 }}>{card.value}</h3>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', marginTop: '1.5rem' }}>
        
        {/* Low Stock Alerts */}
        <div className="glass p-6 animate-slide-up" style={{ padding: '1.5rem', animationDelay: '0.4s' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 style={{ fontSize: '1.125rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertTriangle size={20} color="var(--warning)" /> Alertas de Stock Bajo
            </h3>
          </div>
          
          {data.stock_bajo.length > 0 ? (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Stock Actual</th>
                    <th>Mínimo</th>
                  </tr>
                </thead>
                <tbody>
                  {data.stock_bajo.map(prod => (
                    <tr key={prod.id}>
                      <td>{prod.nombre}</td>
                      <td>
                        <span className="badge badge-danger">{prod.stock_actual}</span>
                      </td>
                      <td>{prod.stock_minimo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)' }}>No hay productos con stock bajo. ¡Todo bien!</p>
          )}
        </div>

        {/* Recent Movements */}
        <div className="glass p-6 animate-slide-up" style={{ padding: '1.5rem', animationDelay: '0.5s' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 style={{ fontSize: '1.125rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ArrowRightLeft size={20} color="var(--primary)" /> Movimientos Recientes
            </h3>
          </div>
          
          {data.movimientos_recientes.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {data.movimientos_recientes.map((mov, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: idx !== data.movimientos_recientes.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                  <div>
                    <p style={{ fontWeight: '500', marginBottom: '0.25rem' }}>{mov.producto}</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(mov.creado_en).toLocaleString()}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontWeight: '600', color: mov.tipo === 'ENTRADA' ? 'var(--success)' : 'var(--danger)' }}>
                      {mov.tipo === 'ENTRADA' ? '+' : '-'}{mov.cantidad}
                    </span>
                    <span className={mov.tipo === 'ENTRADA' ? 'badge badge-success' : 'badge badge-danger'}>
                      {mov.tipo}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)' }}>No hay movimientos recientes.</p>
          )}
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
