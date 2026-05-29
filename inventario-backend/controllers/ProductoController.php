<?php

class ProductoController {
    private $service;

    public function __construct(ProductoService $service) {
        $this->service = $service;
    }

    public function getAll() {
        $productos = $this->service->getAll();
        http_response_code(200);
        echo json_encode($productos);
    }

    public function getById($id) {
        $producto = $this->service->getById($id);
        if ($producto) {
            http_response_code(200);
            echo json_encode($producto);
        } else {
            http_response_code(404);
            echo json_encode(["message" => "Producto no encontrado"]);
        }
    }

    public function create() {
        $data = json_decode(file_get_contents("php://input"), true);
        $result = $this->service->create($data);
        
        if ($result['success']) {
            http_response_code(201);
        } else {
            http_response_code(400);
        }
        echo json_encode($result);
    }

    public function update($id) {
        $data = json_decode(file_get_contents("php://input"), true);
        $result = $this->service->update($id, $data);
        
        if ($result['success']) {
            http_response_code(200);
        } else {
            http_response_code(400);
        }
        echo json_encode($result);
    }

    public function delete($id) {
        $result = $this->service->delete($id);
        
        if ($result['success']) {
            http_response_code(200);
        } else {
            http_response_code(400);
        }
        echo json_encode($result);
    }
}
