import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';
import Modal from '../components/Modal';

const Categorias = () => {
  const { token, user } = useAuth();
  const [categorias, setCategorias] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentCategoria, setCurrentCategoria] = useState({ id: null, nombre: '', descripcion: '' });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    fetchCategorias();
  }, [token]);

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
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (categoria = null) => {
    if (categoria) {
      setCurrentCategoria(categoria);
    } else {
      setCurrentCategoria({ id: null, nombre: '', descripcion: '' });
    }
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    
    if (!currentCategoria.nombre.trim()) {
      setFormError('El nombre es obligatorio');
      return;
    }

    const isEdit = currentCategoria.id !== null;
    const url = isEdit 
      ? `http://localhost/inventario-backend/api/categorias/${currentCategoria.id}` 
      : 'http://localhost/inventario-backend/api/categorias';
    
    try {
      const response = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(currentCategoria)
      });
      
      const result = await response.json();
      
      if (result.success) {
        setIsModalOpen(false);
        fetchCategorias();
      } else {
        setFormError(result.message);
      }
    } catch (error) {
      setFormError('Error de red al guardar');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar esta categoría?')) return;

    try {
      const response = await fetch(`http://localhost/inventario-backend/api/categorias/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();
      
      if (result.success) {
        fetchCategorias();
      } else {
        alert(result.message);
      }
    } catch (error) {
      alert('Error al eliminar');
    }
  };

  const filteredCategorias = categorias.filter(c => 
    c.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-col gap-6 animate-slide-up" style={{ display: 'flex' }}>
      
      <div className="flex justify-between items-center" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', margin: 0 }}>Gestión de Categorías</h2>
          <p style={{ color: 'var(--text-muted)' }}>Agrupa tus productos</p>
        </div>
        {user?.rol === 'ADMIN' && (
          <button className="btn btn-primary" onClick={() => handleOpenModal()}>
            <Plus size={18} /> Nueva Categoría
          </button>
        )}
      </div>

      <div className="glass p-4" style={{ padding: '1rem', display: 'flex' }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
          <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            className="input-control w-full" 
            placeholder="Buscar categoría..." 
            style={{ paddingLeft: '2.5rem', width: '100%', margin: 0 }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="glass overflow-hidden">
        <div className="table-container">
          {loading ? (
            <div style={{ padding: '2rem', textAlign: 'center' }}>Cargando categorías...</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Descripción</th>
                  <th style={{ textAlign: 'right' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredCategorias.length > 0 ? (
                  filteredCategorias.map(cat => (
                    <tr key={cat.id}>
                      <td style={{ color: 'var(--text-muted)' }}>#{cat.id}</td>
                      <td style={{ fontWeight: '500' }}>{cat.nombre}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{cat.descripcion || '-'}</td>
                      <td style={{ textAlign: 'right' }}>
                        {user?.rol === 'ADMIN' ? (
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                            <button onClick={() => handleOpenModal(cat)} className="btn" style={{ padding: '0.4rem', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary)' }}>
                              <Edit2 size={16} />
                            </button>
                            <button onClick={() => handleDelete(cat.id)} className="btn" style={{ padding: '0.4rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' }}>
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
                    <td colSpan="4" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No se encontraron categorías.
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
        title={currentCategoria.id ? "Editar Categoría" : "Nueva Categoría"}
      >
        <form onSubmit={handleSave}>
          {formError && (
            <div className="badge badge-danger mb-4 text-center block w-full py-2" style={{ borderRadius: '8px', marginBottom: '1rem' }}>
              {formError}
            </div>
          )}
          <div className="input-group">
            <label>Nombre de la Categoría</label>
            <input 
              type="text" 
              className="input-control" 
              value={currentCategoria.nombre}
              onChange={e => setCurrentCategoria({...currentCategoria, nombre: e.target.value})}
              required
            />
          </div>
          <div className="input-group" style={{ marginBottom: '1.5rem' }}>
            <label>Descripción (Opcional)</label>
            <textarea 
              className="input-control" 
              rows="3"
              value={currentCategoria.descripcion}
              onChange={e => setCurrentCategoria({...currentCategoria, descripcion: e.target.value})}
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

export default Categorias;
