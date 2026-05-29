<?php

class MovimientoRepository {
    private $db;

    public function __construct($db) {
        $this->db = $db;
    }

    public function findAll() {
        $query = "
            SELECT m.*, p.nombre as producto_nombre, m.stock_despues as stock_actual, u.nombre as usuario_nombre 
            FROM movimientos m 
            JOIN productos p ON m.producto_id = p.id 
            JOIN usuarios u ON m.usuario_id = u.id 
            ORDER BY m.creado_en DESC
        ";
        $stmt = $this->db->prepare($query);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function create($producto_id, $usuario_id, $tipo, $cantidad, $motivo, $stock_despues) {
        $query = "
            INSERT INTO movimientos (producto_id, usuario_id, tipo, cantidad, motivo, stock_despues) 
            VALUES (:producto_id, :usuario_id, :tipo, :cantidad, :motivo, :stock_despues)
        ";
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':producto_id', $producto_id);
        $stmt->bindParam(':usuario_id', $usuario_id);
        $stmt->bindParam(':tipo', $tipo);
        $stmt->bindParam(':cantidad', $cantidad);
        $stmt->bindParam(':motivo', $motivo);
        $stmt->bindParam(':stock_despues', $stock_despues);
        return $stmt->execute();
    }
}
