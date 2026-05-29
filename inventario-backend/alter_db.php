<?php
require_once 'config/Database.php';

try {
    $db = Database::getInstance()->getConnection();
    
    // Add rol column if it doesn't exist
    $db->exec("ALTER TABLE usuarios ADD COLUMN rol ENUM('ADMIN', 'USER') DEFAULT 'USER' AFTER email");
    
    // Set the first user as ADMIN
    $db->exec("UPDATE usuarios SET rol = 'ADMIN' WHERE email = 'admin@inventario.com'");
    
    echo "Column 'rol' added successfully and admin updated!";
} catch (Exception $e) {
    // If it fails, maybe column already exists
    echo "Message: " . $e->getMessage();
}
