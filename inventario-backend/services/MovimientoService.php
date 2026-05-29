<?php

class MovimientoService {
    private $movimientoRepository;
    private $productoRepository;

    public function __construct(MovimientoRepository $movimientoRepository, ProductoRepository $productoRepository) {
        $this->movimientoRepository = $movimientoRepository;
        $this->productoRepository = $productoRepository;
    }

    public function getAll() {
        return $this->movimientoRepository->findAll();
    }

    public function registrarMovimiento($data, $usuario_id) {
        if (!isset($data['producto_id'], $data['tipo'], $data['cantidad'])) {
            return ["success" => false, "message" => "Producto, tipo y cantidad son requeridos"];
        }

        $tipo = strtoupper($data['tipo']);
        if ($tipo !== 'ENTRADA' && $tipo !== 'SALIDA') {
            return ["success" => false, "message" => "El tipo debe ser ENTRADA o SALIDA"];
        }

        $cantidad = (int) $data['cantidad'];
        if ($cantidad <= 0) {
            return ["success" => false, "message" => "La cantidad debe ser mayor a 0"];
        }

        $producto = $this->productoRepository->findById($data['producto_id']);
        if (!$producto) {
            return ["success" => false, "message" => "Producto no encontrado"];
        }

        if ($tipo === 'SALIDA' && $producto['stock_actual'] < $cantidad) {
            return ["success" => false, "message" => "Stock insuficiente para realizar la salida"];
        }

        $motivo = isset($data['motivo']) ? $data['motivo'] : '';
        
        $stock_despues = $tipo === 'ENTRADA' 
            ? $producto['stock_actual'] + $cantidad 
            : $producto['stock_actual'] - $cantidad;

        try {
            // Se debería usar una transacción aquí para mayor consistencia
            $this->movimientoRepository->create($data['producto_id'], $usuario_id, $tipo, $cantidad, $motivo, $stock_despues);
            $this->productoRepository->updateStock($data['producto_id'], $cantidad, $tipo);

            return ["success" => true, "message" => "Movimiento registrado exitosamente"];
        } catch (Exception $e) {
            return ["success" => false, "message" => "Error al registrar el movimiento: " . $e->getMessage()];
        }
    }
}
