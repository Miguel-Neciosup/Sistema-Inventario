<?php
// Manejar CORS
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Carga simple de clases (autoloader manual para este proyecto)
spl_autoload_register(function ($class_name) {
    $directories = ['config', 'controllers', 'services', 'repositories', 'middleware', 'util'];
    foreach ($directories as $dir) {
        $file = __DIR__ . '/' . $dir . '/' . $class_name . '.php';
        if (file_exists($file)) {
            require_once $file;
            return;
        }
    }
});

// Enrutamiento básico
$request_uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$method = $_SERVER['REQUEST_METHOD'];

// Como es un proyecto local, la URL puede tener un prefijo (ej: /inventario-backend/api/...)
// Extraemos la parte final
$uri_parts = explode('/', trim($request_uri, '/'));
$api_index = array_search('api', $uri_parts);

if ($api_index !== false && isset($uri_parts[$api_index + 1])) {
    $resource = $uri_parts[$api_index + 1];
    $id = isset($uri_parts[$api_index + 2]) ? $uri_parts[$api_index + 2] : null;

    // Aquí podríamos incluir routes/api.php pero haremos un enrutador simple inline para facilitar
    require_once __DIR__ . '/routes/api.php';
    handleRequest($method, $resource, $id);
} else {
    http_response_code(404);
    echo json_encode(["message" => "Ruta no encontrada"]);
}
