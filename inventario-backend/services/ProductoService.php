<?php

class ProductoService {
    private $repository;

    public function __construct(ProductoRepository $repository) {
        $this->repository = $repository;
    }

    public function getAll() {
        return $this->repository->findAll();
    }

    public function getById($id) {
        return $this->repository->findById($id);
    }

    public function create($data) {
        if (!isset($data['categoria_id'], $data['nombre'], $data['precio'])) {
            return ["success" => false, "message" => "Categoría, nombre y precio son requeridos"];
        }
        
        $descripcion = isset($data['descripcion']) ? $data['descripcion'] : '';
        $stock_minimo = isset($data['stock_minimo']) ? $data['stock_minimo'] : 10;
        
        try {
            $id = $this->repository->create($data['categoria_id'], $data['nombre'], $descripcion, $data['precio'], $stock_minimo);
            return ["success" => true, "message" => "Producto creado", "id" => $id];
        } catch (Exception $e) {
            return ["success" => false, "message" => "Error al crear el producto: " . $e->getMessage()];
        }
    }

    public function update($id, $data) {
        if (!isset($data['categoria_id'], $data['nombre'], $data['precio'])) {
            return ["success" => false, "message" => "Categoría, nombre y precio son requeridos"];
        }
        
        $descripcion = isset($data['descripcion']) ? $data['descripcion'] : '';
        $stock_minimo = isset($data['stock_minimo']) ? $data['stock_minimo'] : 10;
        
        try {
            $this->repository->update($id, $data['categoria_id'], $data['nombre'], $descripcion, $data['precio'], $stock_minimo);
            return ["success" => true, "message" => "Producto actualizado"];
        } catch (Exception $e) {
            return ["success" => false, "message" => "Error al actualizar el producto: " . $e->getMessage()];
        }
    }

    public function delete($id) {
        try {
            $this->repository->delete($id);
            return ["success" => true, "message" => "Producto eliminado"];
        } catch (Exception $e) {
            return ["success" => false, "message" => "Error al eliminar el producto (probablemente tiene movimientos asociados)"];
        }
    }
}
