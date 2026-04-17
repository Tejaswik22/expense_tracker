<?php
require_once '../includes/db_connect.php';

header('Content-Type: application/json');

$data = json_decode(file_get_contents('php://input'), true);

if (!$data || !isset($data['expense_id'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Expense ID is required']);
    exit;
}

try {
    $stmt = $pdo->prepare("DELETE FROM expenses WHERE expense_id = ?");
    $stmt->execute([$data['expense_id']]);
    echo json_encode(['message' => 'Expense deleted successfully']);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>
