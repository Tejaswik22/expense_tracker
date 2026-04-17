<?php
require_once '../includes/db_connect.php';

header('Content-Type: application/json');

$user_id = $_GET['user_id'] ?? 1; // Default to user 1 for demo

try {
    $stmt = $pdo->prepare("SELECT e.*, c.category_name FROM expenses e JOIN categories c ON e.category_id = c.category_id WHERE e.user_id = ? ORDER BY e.expense_date DESC");
    $stmt->execute([$user_id]);
    $expenses = $stmt->fetchAll();
    echo json_encode($expenses);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>
