<?php

class ReporteController {
    private $db;

    public function __construct($db) {
        $this->db = $db;
    }

    public function getResumen() {
        try {
            // Total de productos
            $stmt = $this->db->query("SELECT COUNT(*) as total FROM productos");
            $total_productos = $stmt->fetch()['total'];

            // Valor total del inventario
            $stmt = $this->db->query("SELECT SUM(precio * stock_actual) as valor_total FROM productos");
            $valor_total = $stmt->fetch()['valor_total'] ?? 0;

            // Productos con stock bajo
            $stmt = $this->db->query("
                SELECT id, nombre, stock_actual, stock_minimo 
                FROM productos 
                WHERE stock_actual <= stock_minimo
                ORDER BY stock_actual ASC
            ");
            $productos_bajo_stock = $stmt->fetchAll();

            // Total de categorías
            $stmt = $this->db->query("SELECT COUNT(*) as total FROM categorias");
            $total_categorias = $stmt->fetch()['total'];

            // Movimientos recientes
            $stmt = $this->db->query("
                SELECT m.tipo, m.cantidad, m.creado_en, p.nombre as producto
                FROM movimientos m
                JOIN productos p ON m.producto_id = p.id
                ORDER BY m.creado_en DESC LIMIT 5
            ");
            $movimientos_recientes = $stmt->fetchAll();

            http_response_code(200);
            echo json_encode([
                "total_productos" => (int)$total_productos,
                "valor_total" => (float)$valor_total,
                "total_categorias" => (int)$total_categorias,
                "stock_bajo" => $productos_bajo_stock,
                "movimientos_recientes" => $movimientos_recientes
            ]);

        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["message" => "Error al generar el reporte", "error" => $e->getMessage()]);
        }
    }
}
