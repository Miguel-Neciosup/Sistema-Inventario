<?php

function handleRequest($method, $resource, $id) {
    // Instanciar dependencias comunes (esto es muy básico, en un framework real se usa un contenedor de DI)
    $db = Database::getInstance()->getConnection();

    switch ($resource) {
        case 'auth':
            $repository = new UsuarioRepository($db);
            $service = new AuthService($repository);
            $controller = new AuthController($service);

            if ($method === 'POST') {
                if ($id === 'login') {
                    $controller->login();
                } else {
                    http_response_code(404);
                    echo json_encode(["message" => "Endpoint no encontrado"]);
                }
            } else {
                http_response_code(405);
                echo json_encode(["message" => "Método no permitido"]);
            }
            break;

        case 'categorias':
            AuthMiddleware::authenticate();
            $repository = new CategoriaRepository($db);
            $service = new CategoriaService($repository);
            $controller = new CategoriaController($service);

            switch ($method) {
                case 'GET':
                    if ($id) {
                        $controller->getById($id);
                    } else {
                        $controller->getAll();
                    }
                    break;
                case 'POST':
                    $controller->create();
                    break;
                case 'PUT':
                    if ($id) $controller->update($id);
                    break;
                case 'DELETE':
                    if ($id) $controller->delete($id);
                    break;
            }
            break;
        
        case 'productos':
            AuthMiddleware::authenticate();
            $repository = new ProductoRepository($db);
            $service = new ProductoService($repository);
            $controller = new ProductoController($service);

            switch ($method) {
                case 'GET':
                    if ($id) $controller->getById($id);
                    else $controller->getAll();
                    break;
                case 'POST':
                    $controller->create();
                    break;
                case 'PUT':
                    if ($id) $controller->update($id);
                    break;
                case 'DELETE':
                    if ($id) $controller->delete($id);
                    break;
            }
            break;

        case 'movimientos':
            AuthMiddleware::authenticate();
            $movRepository = new MovimientoRepository($db);
            $prodRepository = new ProductoRepository($db);
            $service = new MovimientoService($movRepository, $prodRepository);
            $controller = new MovimientoController($service);

            switch ($method) {
                case 'GET':
                    $controller->getAll();
                    break;
                case 'POST':
                    $controller->create();
                    break;
            }
            break;

        case 'dashboard':
            AuthMiddleware::authenticate();
            // Para el dashboard usamos un controlador directo por simplicidad
            $controller = new ReporteController($db);
            if ($method === 'GET') {
                $controller->getResumen();
            }
            break;

        case 'usuarios':
            AuthMiddleware::authenticate();
            // Optional: verify role inside controller or here
            $repository = new UsuarioRepository($db);
            $service = new UsuarioService($repository);
            $controller = new UsuarioController($service);

            switch ($method) {
                case 'GET':
                    $controller->getAll();
                    break;
                case 'POST':
                    $controller->create();
                    break;
                case 'PUT':
                    if ($id) $controller->update($id);
                    break;
                case 'DELETE':
                    if ($id) $controller->delete($id);
                    break;
            }
            break;
            
        default:
            http_response_code(404);
            echo json_encode(["message" => "Recurso no encontrado"]);
            break;
    }
}
