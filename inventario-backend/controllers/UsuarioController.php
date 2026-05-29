<?php

class UsuarioController {
    private $service;

    public function __construct(UsuarioService $service) {
        $this->service = $service;
    }

    // Only Admins should hit these endpoints, the middleware or routes should enforce this
    public function getAll() {
        $usuarios = $this->service->getAll();
        http_response_code(200);
        echo json_encode($usuarios);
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
