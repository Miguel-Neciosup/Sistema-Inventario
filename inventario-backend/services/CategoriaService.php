<?php

class CategoriaService {
    private $repository;

    public function __construct(CategoriaRepository $repository) {
        $this->repository = $repository;
    }

    public function getAll() {
        return $this->repository->findAll();
    }

    public function getById($id) {
        return $this->repository->findById($id);
    }

    public function create($data) {
        if (!isset($data['nombre']) || empty($data['nombre'])) {
            return ["success" => false, "message" => "El nombre es requerido"];
        }
        $descripcion = isset($data['descripcion']) ? $data['descripcion'] : '';
        
        try {
            $this->repository->create($data['nombre'], $descripcion);
            return ["success" => true, "message" => "Categoría creada"];
        } catch (Exception $e) {
            return ["success" => false, "message" => "Error al crear la categoría: " . $e->getMessage()];
        }
    }

    public function update($id, $data) {
        if (!isset($data['nombre']) || empty($data['nombre'])) {
            return ["success" => false, "message" => "El nombre es requerido"];
        }
        $descripcion = isset($data['descripcion']) ? $data['descripcion'] : '';
        
        try {
            $this->repository->update($id, $data['nombre'], $descripcion);
            return ["success" => true, "message" => "Categoría actualizada"];
        } catch (Exception $e) {
            return ["success" => false, "message" => "Error al actualizar la categoría: " . $e->getMessage()];
        }
    }

    public function delete($id) {
        try {
            $this->repository->delete($id);
            return ["success" => true, "message" => "Categoría eliminada"];
        } catch (Exception $e) {
            return ["success" => false, "message" => "Error al eliminar la categoría (probablemente tiene productos asociados)"];
        }
    }
}
