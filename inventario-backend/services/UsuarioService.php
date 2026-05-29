<?php

class UsuarioService {
    private $repository;

    public function __construct(UsuarioRepository $repository) {
        $this->repository = $repository;
    }

    public function getAll() {
        return $this->repository->findAll();
    }

    public function create($data) {
        if (!isset($data['nombre'], $data['email'], $data['password'])) {
            return ["success" => false, "message" => "Nombre, email y contraseña son requeridos"];
        }

        $rol = isset($data['rol']) && in_array($data['rol'], ['ADMIN', 'USER']) ? $data['rol'] : 'USER';
        $hash = password_hash($data['password'], PASSWORD_BCRYPT);

        try {
            $this->repository->create($data['nombre'], $data['email'], $hash, $rol);
            return ["success" => true, "message" => "Usuario creado"];
        } catch (Exception $e) {
            return ["success" => false, "message" => "Error: el email podría estar en uso"];
        }
    }

    public function update($id, $data) {
        if (!isset($data['nombre'], $data['email'])) {
            return ["success" => false, "message" => "Nombre y email son requeridos"];
        }

        $rol = isset($data['rol']) && in_array($data['rol'], ['ADMIN', 'USER']) ? $data['rol'] : 'USER';

        try {
            $this->repository->update($id, $data['nombre'], $data['email'], $rol);
            
            if (isset($data['password']) && !empty($data['password'])) {
                $hash = password_hash($data['password'], PASSWORD_BCRYPT);
                $this->repository->updatePassword($id, $hash);
            }
            
            return ["success" => true, "message" => "Usuario actualizado"];
        } catch (Exception $e) {
            return ["success" => false, "message" => "Error al actualizar el usuario"];
        }
    }

    public function delete($id) {
        try {
            $this->repository->delete($id);
            return ["success" => true, "message" => "Usuario eliminado"];
        } catch (Exception $e) {
            return ["success" => false, "message" => "Error al eliminar el usuario"];
        }
    }
}
