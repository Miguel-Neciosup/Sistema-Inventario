import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ArrowDownCircle, ArrowUpCircle, Search, FileText, Calendar } from 'lucide-react';
import Modal from '../components/Modal';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const Movimientos = () => {
  const { token } = useAuth();
  const [movimientos, setMovimientos] = useState([]);
  const [productos, setProductos] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentMovimiento, setCurrentMovimiento] = useState({ 
    producto_id: '', tipo: 'ENTRADA', cantidad: '', motivo: '' 
  });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    fetchMovimientos();
    fetchProductos();
  }, [token]);

  const fetchMovimientos = async () => {
    try {
      const response = await fetch('http://localhost/inventario-backend/api/movimientos', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setMovimientos(data);
      }
    } catch (error) {
      console.error('Error fetching movimientos:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProductos = async () => {
    try {
      const response = await fetch('http://localhost/inventario-backend/api/productos', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setProductos(data);
      }
    } catch (error) {
      console.error('Error fetching productos:', error);
    }
  };

  const handleOpenModal = (tipo) => {
    setCurrentMovimiento({ producto_id: (productos[0]?.id || ''), tipo, cantidad: '', motivo: '' });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    
    if (!currentMovimiento.producto_id || !currentMovimiento.cantidad) {
      setFormError('Producto y cantidad son obligatorios');
      return;
    }

    try {
      const response = await fetch('http://localhost/inventario-backend/api/movimientos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(currentMovimiento)
      });
      
      const result = await response.json();
      
      if (result.success) {
        setIsModalOpen(false);
        fetchMovimientos();
        fetchProductos(); // Refresh products so the stock in the dropdown updates
      } else {
        setFormError(result.message);
      }
    } catch (error) {
      setFormError('Error de red al guardar');
    }
  };

  const filteredMovimientos = movimientos.filter(m => {
    // Parse the ISO date string
    const dateStr = m.creado_en.split(' ')[0]; // Gets 'YYYY-MM-DD' part assuming standard SQL format
    const matchSearch = m.producto_nombre.toLowerCase().includes(searchTerm.toLowerCase());
    
    let matchInicio = true;
    let matchFin = true;

    if (fechaInicio) {
      matchInicio = dateStr >= fechaInicio;
    }
    if (fechaFin) {
      matchFin = dateStr <= fechaFin;
    }

    return matchSearch && matchInicio && matchFin;
  });

  const handleDownloadPDF = () => {
    try {
      const doc = new jsPDF();
      
      // Título
      doc.setFontSize(18);
      doc.text("Reporte de Movimientos de Inventario", 14, 22);
      
      // Fecha del reporte
      doc.setFontSize(11);
      doc.setTextColor(100);
      doc.text(`Fecha de emisión: ${new Date().toLocaleString()}`, 14, 30);
      
      // Configurar tabla
      const tableColumn = ["Fecha", "Producto", "Tipo", "Cantidad", "Stock Restante", "Usuario", "Motivo"];
      const tableRows = [];

      filteredMovimientos.forEach(mov => {
        const movimientoData = [
          new Date(mov.creado_en).toLocaleString(),
          mov.producto_nombre,
          mov.tipo,
          (mov.tipo === 'ENTRADA' ? '+' : '-') + mov.cantidad,
          mov.stock_actual,
          mov.usuario_nombre,
          mov.motivo || '-'
        ];
        tableRows.push(movimientoData);
      });

      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 40,
        theme: 'grid',
        styles: { fontSize: 8 },
        headStyles: { fillColor: [59, 130, 246] }
      });

      doc.save(`reporte_movimientos_${new Date().getTime()}.pdf`);
    } catch (error) {
      console.error("Error al generar PDF:", error);
      alert("Hubo un error al generar el PDF. Revisa la consola.");
    }
  };

  return (
    <div className="flex-col gap-6 animate-slide-up" style={{ display: 'flex' }}>
      
      <div className="flex justify-between items-center" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', margin: 0 }}>Historial de Movimientos</h2>
          <p style={{ color: 'var(--text-muted)' }}>Registra entradas y salidas de stock</p>
        </div>
        
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Filtros de Rango de Fechas */}
          <div style={{ display: 'flex', gap: '0.5rem', marginRight: '1rem', alignItems: 'center', background: 'var(--bg-color)', padding: '0.2rem 0.5rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <Calendar size={16} color="var(--text-muted)" />
            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Desde:</span>
            <input 
              type="date" 
              className="input-control" 
              value={fechaInicio} 
              onChange={(e) => setFechaInicio(e.target.value)} 
              style={{ padding: '0.2rem 0.5rem', height: 'auto', border: 'none', background: 'transparent', margin: 0, outline: 'none' }} 
            />
            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>Hasta:</span>
            <input 
              type="date" 
              className="input-control" 
              value={fechaFin} 
              onChange={(e) => setFechaFin(e.target.value)} 
              style={{ padding: '0.2rem 0.5rem', height: 'auto', border: 'none', background: 'transparent', margin: 0, outline: 'none' }} 
            />
          </div>

          <button className="btn" style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary)' }} onClick={handleDownloadPDF}>
            <FileText size={18} /> Descargar PDF
          </button>
          <button className="btn" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }} onClick={() => handleOpenModal('ENTRADA')}>
            <ArrowUpCircle size={18} /> Registrar Entrada
          </button>
          <button className="btn" style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' }} onClick={() => handleOpenModal('SALIDA')}>
            <ArrowDownCircle size={18} /> Registrar Salida
          </button>
        </div>
      </div>

      <div className="glass p-4" style={{ padding: '1rem', display: 'flex' }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
          <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            className="input-control w-full" 
            placeholder="Buscar por nombre de producto..." 
            style={{ paddingLeft: '2.5rem', width: '100%', margin: 0 }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="glass overflow-hidden">
        <div className="table-container">
          {loading ? (
            <div style={{ padding: '2rem', textAlign: 'center' }}>Cargando movimientos...</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Producto</th>
                  <th>Tipo</th>
                  <th>Cantidad</th>
                  <th>Stock Actual</th>
                  <th>Usuario</th>
                  <th>Motivo</th>
                </tr>
              </thead>
              <tbody>
                {filteredMovimientos.length > 0 ? (
                  filteredMovimientos.map(mov => (
                    <tr key={mov.id}>
                      <td style={{ color: 'var(--text-muted)' }}>{new Date(mov.creado_en).toLocaleString()}</td>
                      <td style={{ fontWeight: '500' }}>{mov.producto_nombre}</td>
                      <td>
                        <span className={`badge ${mov.tipo === 'ENTRADA' ? 'badge-success' : 'badge-danger'}`}>
                          {mov.tipo}
                        </span>
                      </td>
                      <td style={{ fontWeight: '600', color: mov.tipo === 'ENTRADA' ? 'var(--success)' : 'var(--danger)' }}>
                        {mov.tipo === 'ENTRADA' ? '+' : '-'}{mov.cantidad}
                      </td>
                      <td style={{ fontWeight: '500', color: 'var(--text-main)' }}>
                        {mov.stock_actual}
                      </td>
                      <td style={{ color: 'var(--text-muted)' }}>{mov.usuario_nombre}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{mov.motivo || '-'}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No se encontraron movimientos.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={currentMovimiento.tipo === 'ENTRADA' ? "Registrar Entrada de Stock" : "Registrar Salida de Stock"}
      >
        <form onSubmit={handleSave}>
          {formError && (
            <div className="badge badge-danger mb-4 text-center block w-full py-2" style={{ borderRadius: '8px', marginBottom: '1rem' }}>
              {formError}
            </div>
          )}
          
          <div className="input-group">
            <label>Producto</label>
            <select 
              className="input-control" 
              value={currentMovimiento.producto_id}
              onChange={e => setCurrentMovimiento({...currentMovimiento, producto_id: e.target.value})}
              required
              style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-main)' }}
            >
              {productos.length === 0 && <option value="">No hay productos creados</option>}
              {productos.map(p => (
                <option key={p.id} value={p.id}>{p.nombre} (Stock: {p.stock_actual})</option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label>Cantidad a {currentMovimiento.tipo === 'ENTRADA' ? 'añadir' : 'retirar'}</label>
            <input 
              type="number" 
              min="1"
              className="input-control" 
              value={currentMovimiento.cantidad}
              onChange={e => setCurrentMovimiento({...currentMovimiento, cantidad: e.target.value})}
              required
            />
          </div>

          <div className="input-group" style={{ marginBottom: '1.5rem' }}>
            <label>Motivo (Opcional)</label>
            <input 
              type="text"
              className="input-control" 
              placeholder="Ej: Compra a proveedor, Producto dañado..."
              value={currentMovimiento.motivo}
              onChange={e => setCurrentMovimiento({...currentMovimiento, motivo: e.target.value})}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
            <button type="button" className="btn" style={{ background: 'var(--bg-color)', color: 'var(--text-main)' }} onClick={() => setIsModalOpen(false)}>Cancelar</button>
            <button type="submit" className={`btn ${currentMovimiento.tipo === 'ENTRADA' ? 'btn-primary' : 'btn-danger'}`}>
              Confirmar
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};

export default Movimientos;
