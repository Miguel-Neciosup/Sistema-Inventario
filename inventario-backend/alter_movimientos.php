<?php
require_once 'config/Database.php';

try {
    $db = Database::getInstance()->getConnection();
    $db->exec("ALTER TABLE movimientos ADD COLUMN stock_despues INT DEFAULT 0 AFTER cantidad");
    
    // Attempt to set current stock as fallback for old records
    $db->exec("UPDATE movimientos m JOIN productos p ON m.producto_id = p.id SET m.stock_despues = p.stock_actual");
    
    echo "Column 'stock_despues' added successfully!";
} catch (Exception $e) {
    echo "Message: " . $e->getMessage();
}
