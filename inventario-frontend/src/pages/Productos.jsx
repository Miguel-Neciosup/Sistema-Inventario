import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, Search, Edit2, Trash2 } from 'lucide-react';
import Modal from '../components/Modal';

const Productos = () => {
  const { token, user } = useAuth();
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentProducto, setCurrentProducto] = useState({ 
    id: null, categoria_id: '', nombre: '', descripcion: '', precio: '', stock_minimo: 10 
  });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    fetchProductos();
    fetchCategorias();
  }, [token]);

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
    } finally {
      setLoading(false);
    }
  };

  const fetchCategorias = async () => {
    try {
      const response = await fetch('http://localhost/inventario-backend/api/categorias', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCategorias(data);
      }
    } catch (error) {
      console.error('Error fetching categorias:', error);
    }
  };

  const handleOpenModal = (producto = null) => {
    if (producto) {
      setCurrentProducto(producto);
    } else {
      setCurrentProducto({ id: null, categoria_id: (categorias[0]?.id || ''), nombre: '', descripcion: '', precio: '', stock_minimo: 10 });
    }
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    
    if (!currentProducto.nombre.trim() || !currentProducto.categoria_id || !currentProducto.precio) {
      setFormError('Nombre, categoría y precio son obligatorios');
      return;
    }

    const isEdit = currentProducto.id !== null;
    const url = isEdit 
      ? `http://localhost/inventario-backend/api/productos/${currentProducto.id}` 
      : 'http://localhost/inventario-backend/api/productos';
    
    try {
      const response = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(currentProducto)
      });
      
      const result = await response.json();
      
      if (result.success) {
        setIsModalOpen(false);
        fetchProductos();
      } else {
        setFormError(result.message);
      }
    } catch (error) {
      setFormError('Error de red al guardar');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este producto?')) return;

    try {
      const response = await fetch(`http://localhost/inventario-backend/api/productos/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();
      
      if (result.success) {
        fetchProductos();
      } else {
        alert(result.message);
      }
    } catch (error) {
      alert('Error al eliminar');
    }
  };

  const filteredProductos = productos.filter(p => 
    p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (p.categoria_nombre && p.categoria_nombre.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="flex-col gap-6 animate-slide-up" style={{ display: 'flex' }}>
      
      <div className="flex justify-between items-center" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', margin: 0 }}>Gestión de Productos</h2>
          <p style={{ color: 'var(--text-muted)' }}>Administra el inventario de productos</p>
        </div>
        {user?.rol === 'ADMIN' && (
          <button className="btn btn-primary" onClick={() => handleOpenModal()}>
            <Plus size={18} /> Nuevo Producto
          </button>
        )}
      </div>

      <div className="glass p-4" style={{ padding: '1rem', display: 'flex', gap: '1rem' }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
          <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            className="input-control w-full" 
            placeholder="Buscar por nombre o categoría..." 
            style={{ paddingLeft: '2.5rem', width: '100%', margin: 0 }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="glass overflow-hidden">
        <div className="table-container">
          {loading ? (
            <div style={{ padding: '2rem', textAlign: 'center' }}>Cargando productos...</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Stock Actual</th>
                  <th style={{ textAlign: 'right' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredProductos.length > 0 ? (
                  filteredProductos.map(prod => (
                    <tr key={prod.id}>
                      <td style={{ color: 'var(--text-muted)' }}>#{prod.id}</td>
                      <td style={{ fontWeight: '500' }}>{prod.nombre}</td>
                      <td>{prod.categoria_nombre || 'Sin categoría'}</td>
                      <td>${Number(prod.precio).toFixed(2)}</td>
                      <td>
                        <span className={`badge ${prod.stock_actual <= prod.stock_minimo ? 'badge-danger' : 'badge-success'}`}>
                          {prod.stock_actual}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {user?.rol === 'ADMIN' ? (
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                            <button onClick={() => handleOpenModal(prod)} className="btn" style={{ padding: '0.4rem', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary)' }}>
                              <Edit2 size={16} />
                            </button>
                            <button onClick={() => handleDelete(prod.id)} className="btn" style={{ padding: '0.4rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' }}>
                              <Trash2 size={16} />
                            </button>
                          </div>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Sin permisos</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No se encontraron productos.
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
        title={currentProducto.id ? "Editar Producto" : "Nuevo Producto"}
      >
        <form onSubmit={handleSave}>
          {formError && (
            <div className="badge badge-danger mb-4 text-center block w-full py-2" style={{ borderRadius: '8px', marginBottom: '1rem' }}>
              {formError}
            </div>
          )}
          
          <div className="input-group">
            <label>Nombre del Producto</label>
            <input 
              type="text" 
              className="input-control" 
              value={currentProducto.nombre}
              onChange={e => setCurrentProducto({...currentProducto, nombre: e.target.value})}
              required
            />
          </div>

          <div className="input-group">
            <label>Categoría</label>
            <select 
              className="input-control" 
              value={currentProducto.categoria_id}
              onChange={e => setCurrentProducto({...currentProducto, categoria_id: e.target.value})}
              required
              style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-main)' }}
            >
              <option value="">Seleccione una categoría</option>
              {categorias.map(c => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <div className="input-group" style={{ flex: 1 }}>
              <label>Precio ($)</label>
              <input 
                type="number" 
                step="0.01"
                className="input-control" 
                value={currentProducto.precio}
                onChange={e => setCurrentProducto({...currentProducto, precio: e.target.value})}
                required
              />
            </div>
            <div className="input-group" style={{ flex: 1 }}>
              <label>Stock Mínimo</label>
              <input 
                type="number" 
                className="input-control" 
                value={currentProducto.stock_minimo}
                onChange={e => setCurrentProducto({...currentProducto, stock_minimo: e.target.value})}
                required
              />
            </div>
          </div>

          <div className="input-group" style={{ marginBottom: '1.5rem' }}>
            <label>Descripción</label>
            <textarea 
              className="input-control" 
              rows="2"
              value={currentProducto.descripcion}
              onChange={e => setCurrentProducto({...currentProducto, descripcion: e.target.value})}
              style={{ resize: 'vertical' }}
            ></textarea>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
            <button type="button" className="btn" style={{ background: 'var(--bg-color)', color: 'var(--text-main)' }} onClick={() => setIsModalOpen(false)}>Cancelar</button>
            <button type="submit" className="btn btn-primary">Guardar</button>
          </div>
        </form>
      </Modal>

    </div>
  );
};

export default Productos;
