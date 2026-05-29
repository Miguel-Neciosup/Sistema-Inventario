<?php

class AuthService {
    private $repository;

    public function __construct(UsuarioRepository $repository) {
        $this->repository = $repository;
    }

    public function login($email, $password) {
        $user = $this->repository->findByEmail($email);

        if (!$user) {
            return ["success" => false, "message" => "Credenciales incorrectas"];
        }

        if (password_verify($password, $user['password'])) {
            $payload = [
                "id" => $user['id'],
                "email" => $user['email'],
                "nombre" => $user['nombre'],
                "rol" => $user['rol'],
                "exp" => time() + (60 * 60 * 24) // 24 hours expiration
            ];
            $token = JwtHandler::encode($payload);

            return [
                "success" => true,
                "token" => $token,
                "user" => [
                    "id" => $user['id'],
                    "nombre" => $user['nombre'],
                    "email" => $user['email'],
                    "rol" => $user['rol']
                ]
            ];
        }

        return ["success" => false, "message" => "Credenciales incorrectas"];
    }
}
