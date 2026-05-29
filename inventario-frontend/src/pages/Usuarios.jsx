import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit2, Trash2, Search, Shield, User } from 'lucide-react';
import Modal from '../components/Modal';

const Usuarios = () => {
  const { token, user } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentUsuario, setCurrentUsuario] = useState({ id: null, nombre: '', email: '', password: '', rol: 'USER' });
  const [formError, setFormError] = useState('');

  // Protect page (double check, usually handled by routing)
  if (user?.rol !== 'ADMIN') {
    return <div className="p-8 text-center"><p>No tienes permiso para ver esta página.</p></div>;
  }

  useEffect(() => {
    fetchUsuarios();
  }, [token]);

  const fetchUsuarios = async () => {
    try {
      const response = await fetch('http://localhost/inventario-backend/api/usuarios', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setUsuarios(data);
      }
    } catch (error) {
      console.error('Error fetching usuarios:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (usuarioObj = null) => {
    if (usuarioObj) {
      setCurrentUsuario({ ...usuarioObj, password: '' });
    } else {
      setCurrentUsuario({ id: null, nombre: '', email: '', password: '', rol: 'USER' });
    }
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    
    if (!currentUsuario.nombre || !currentUsuario.email) {
      setFormError('Nombre y correo son obligatorios');
      return;
    }

    if (!currentUsuario.id && !currentUsuario.password) {
      setFormError('La contraseña es obligatoria para nuevos usuarios');
      return;
    }

    const isEdit = currentUsuario.id !== null;
    const url = isEdit 
      ? `http://localhost/inventario-backend/api/usuarios/${currentUsuario.id}` 
      : 'http://localhost/inventario-backend/api/usuarios';
    
    try {
      const response = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(currentUsuario)
      });
      
      const result = await response.json();
      
      if (result.success) {
        setIsModalOpen(false);
        fetchUsuarios();
      } else {
        setFormError(result.message);
      }
    } catch (error) {
      setFormError('Error de red al guardar');
    }
  };

  const handleDelete = async (id) => {
    if (id === user.id) {
      alert('No puedes eliminarte a ti mismo.');
      return;
    }
    if (!window.confirm('¿Estás seguro de eliminar este usuario?')) return;

    try {
      const response = await fetch(`http://localhost/inventario-backend/api/usuarios/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();
      
      if (result.success) {
        fetchUsuarios();
      } else {
        alert(result.message);
      }
    } catch (error) {
      alert('Error al eliminar');
    }
  };

  const filteredUsuarios = usuarios.filter(u => 
    u.nombre.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-col gap-6 animate-slide-up" style={{ display: 'flex' }}>
      
      <div className="flex justify-between items-center" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', margin: 0 }}>Gestión de Usuarios</h2>
          <p style={{ color: 'var(--text-muted)' }}>Administra accesos al sistema</p>
        </div>
        <button className="btn btn-primary" onClick={() => handleOpenModal()}>
          <Plus size={18} /> Nuevo Usuario
        </button>
      </div>

      <div className="glass p-4" style={{ padding: '1rem', display: 'flex' }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
          <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            className="input-control w-full" 
            placeholder="Buscar por nombre o correo..." 
            style={{ paddingLeft: '2.5rem', width: '100%', margin: 0 }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="glass overflow-hidden">
        <div className="table-container">
          {loading ? (
            <div style={{ padding: '2rem', textAlign: 'center' }}>Cargando usuarios...</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Correo</th>
                  <th>Rol</th>
                  <th>Fecha Creación</th>
                  <th style={{ textAlign: 'right' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsuarios.length > 0 ? (
                  filteredUsuarios.map(u => (
                    <tr key={u.id}>
                      <td style={{ fontWeight: '500' }}>{u.nombre}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{u.email}</td>
                      <td>
                        <span className={`badge`} style={{ 
                          backgroundColor: u.rol === 'ADMIN' ? 'rgba(139, 92, 246, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                          color: u.rol === 'ADMIN' ? 'var(--secondary)' : 'var(--primary)',
                          display: 'inline-flex', alignItems: 'center', gap: '4px'
                        }}>
                          {u.rol === 'ADMIN' ? <Shield size={12} /> : <User size={12} />}
                          {u.rol}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-muted)' }}>{new Date(u.creado_en).toLocaleDateString()}</td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                          <button onClick={() => handleOpenModal(u)} className="btn" style={{ padding: '0.4rem', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary)' }}>
                            <Edit2 size={16} />
                          </button>
                          <button onClick={() => handleDelete(u.id)} className="btn" style={{ padding: '0.4rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' }} disabled={u.id === user.id}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No se encontraron usuarios.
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
        title={currentUsuario.id ? "Editar Usuario" : "Nuevo Usuario"}
      >
        <form onSubmit={handleSave}>
          {formError && (
            <div className="badge badge-danger mb-4 text-center block w-full py-2" style={{ borderRadius: '8px', marginBottom: '1rem' }}>
              {formError}
            </div>
          )}
          <div className="input-group">
            <label>Nombre Completo</label>
            <input 
              type="text" 
              className="input-control" 
              value={currentUsuario.nombre}
              onChange={e => setCurrentUsuario({...currentUsuario, nombre: e.target.value})}
              required
            />
          </div>
          <div className="input-group">
            <label>Correo Electrónico</label>
            <input 
              type="email" 
              className="input-control" 
              value={currentUsuario.email}
              onChange={e => setCurrentUsuario({...currentUsuario, email: e.target.value})}
              required
            />
          </div>
          <div className="input-group">
            <label>Contraseña {currentUsuario.id ? '(Dejar vacío para no cambiar)' : ''}</label>
            <input 
              type="password" 
              className="input-control" 
              value={currentUsuario.password}
              onChange={e => setCurrentUsuario({...currentUsuario, password: e.target.value})}
              required={!currentUsuario.id}
            />
          </div>
          <div className="input-group" style={{ marginBottom: '1.5rem' }}>
            <label>Rol del Usuario</label>
            <select 
              className="input-control" 
              value={currentUsuario.rol}
              onChange={e => setCurrentUsuario({...currentUsuario, rol: e.target.value})}
              required
              style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-main)' }}
            >
              <option value="USER">Usuario Estándar</option>
              <option value="ADMIN">Administrador</option>
            </select>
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

export default Usuarios;
