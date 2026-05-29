<?php

class MovimientoController {
    private $service;

    public function __construct(MovimientoService $service) {
        $this->service = $service;
    }

    public function getAll() {
        $movimientos = $this->service->getAll();
        http_response_code(200);
        echo json_encode($movimientos);
    }

    public function create() {
        // En una app real, el middleware asigna el ID del usuario
        $usuario_id = isset($_SERVER['USER_ID']) ? $_SERVER['USER_ID'] : 1; 
        
        $data = json_decode(file_get_contents("php://input"), true);
        $result = $this->service->registrarMovimiento($data, $usuario_id);
        
        if ($result['success']) {
            http_response_code(201);
        } else {
            http_response_code(400);
        }
        echo json_encode($result);
    }
}
