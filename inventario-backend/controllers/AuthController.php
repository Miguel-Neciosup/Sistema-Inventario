<?php

class AuthController {
    private $service;

    public function __construct(AuthService $service) {
        $this->service = $service;
    }

    public function login() {
        $data = json_decode(file_get_contents("php://input"), true);

        if (!isset($data['email']) || !isset($data['password'])) {
            http_response_code(400);
            echo json_encode(["message" => "Email y password requeridos"]);
            return;
        }

        $result = $this->service->login($data['email'], $data['password']);

        if ($result['success']) {
            http_response_code(200);
            echo json_encode($result);
        } else {
            http_response_code(401);
            echo json_encode(["message" => $result['message']]);
        }
    }
}
