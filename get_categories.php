<?php
require_once '../includes/db_connect.php';

header('Content-Type: application/json');

$user_id = $_GET['user_id'] ?? 1; // Default to user 1 for demo

try {
    $stmt = $pdo->prepare("SELECT * FROM categories WHERE user_id = ?");
    $stmt->execute([$user_id]);
    $categories = $stmt->fetchAll();
    echo json_encode($categories);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>
