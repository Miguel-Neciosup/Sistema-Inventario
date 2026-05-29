<?php

class ProductoRepository {
    private $db;

    public function __construct($db) {
        $this->db = $db;
    }

    public function findAll() {
        $query = "
            SELECT p.*, c.nombre as categoria_nombre 
            FROM productos p 
            LEFT JOIN categorias c ON p.categoria_id = c.id 
            ORDER BY p.creado_en DESC
        ";
        $stmt = $this->db->prepare($query);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function findById($id) {
        $query = "
            SELECT p.*, c.nombre as categoria_nombre 
            FROM productos p 
            LEFT JOIN categorias c ON p.categoria_id = c.id 
            WHERE p.id = :id LIMIT 1
        ";
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->execute();
        return $stmt->fetch();
    }

    public function create($categoria_id, $nombre, $descripcion, $precio, $stock_minimo) {
        $query = "
            INSERT INTO productos (categoria_id, nombre, descripcion, precio, stock_minimo) 
            VALUES (:categoria_id, :nombre, :descripcion, :precio, :stock_minimo)
        ";
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':categoria_id', $categoria_id);
        $stmt->bindParam(':nombre', $nombre);
        $stmt->bindParam(':descripcion', $descripcion);
        $stmt->bindParam(':precio', $precio);
        $stmt->bindParam(':stock_minimo', $stock_minimo);
        
        if ($stmt->execute()) {
            return $this->db->lastInsertId();
        }
        return false;
    }

    public function update($id, $categoria_id, $nombre, $descripcion, $precio, $stock_minimo) {
        $query = "
            UPDATE productos 
            SET categoria_id = :categoria_id, nombre = :nombre, descripcion = :descripcion, 
                precio = :precio, stock_minimo = :stock_minimo 
            WHERE id = :id
        ";
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':categoria_id', $categoria_id);
        $stmt->bindParam(':nombre', $nombre);
        $stmt->bindParam(':descripcion', $descripcion);
        $stmt->bindParam(':precio', $precio);
        $stmt->bindParam(':stock_minimo', $stock_minimo);
        $stmt->bindParam(':id', $id);
        return $stmt->execute();
    }

    public function delete($id) {
        $query = "DELETE FROM productos WHERE id = :id";
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':id', $id);
        return $stmt->execute();
    }

    // Método usado por Movimientos para actualizar el stock dinámicamente
    public function updateStock($id, $cantidad, $tipo) {
        if ($tipo === 'ENTRADA') {
            $query = "UPDATE productos SET stock_actual = stock_actual + :cantidad WHERE id = :id";
        } else {
            // Se asume que validamos antes que el stock no sea negativo
            $query = "UPDATE productos SET stock_actual = stock_actual - :cantidad WHERE id = :id";
        }
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':cantidad', $cantidad);
        $stmt->bindParam(':id', $id);
        return $stmt->execute();
    }
}
