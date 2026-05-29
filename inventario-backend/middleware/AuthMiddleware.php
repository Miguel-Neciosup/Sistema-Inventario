<?php

class AuthMiddleware {
    public static function authenticate() {
        $headers = apache_request_headers();
        $authHeader = isset($headers['Authorization']) ? $headers['Authorization'] : '';

        if (!$authHeader || !preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
            http_response_code(401);
            echo json_encode(["message" => "No autorizado. Token no provisto o inválido."]);
            exit;
        }

        $token = $matches[1];
        $decoded = JwtHandler::decode($token);

        if (!$decoded) {
            http_response_code(401);
            echo json_encode(["message" => "No autorizado. Token inválido."]);
            exit;
        }

        // Se podría guardar el $decoded en una variable estática o global para saber qué usuario está haciendo la petición.
        $_SERVER['USER_ID'] = $decoded['id'];
        return true;
    }
}
