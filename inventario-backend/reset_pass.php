<?php
require_once 'config/Database.php';

try {
    $db = Database::getInstance()->getConnection();
    $hash = password_hash('admin123', PASSWORD_BCRYPT);
    $stmt = $db->prepare("UPDATE usuarios SET password = :hash WHERE email = 'admin@inventario.com'");
    $stmt->bindParam(':hash', $hash);
    $stmt->execute();
    echo "Password updated successfully to admin123!";
} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
}
