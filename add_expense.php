<?php
require_once '../includes/db_connect.php';

header('Content-Type: application/json');

$data = json_decode(file_get_contents('php://input'), true);

if (!$data || !isset($data['user_id'], $data['category_id'], $data['amount'], $data['expense_date'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing required fields']);
    exit;
}

try {
    // Use Stored Procedure for adding expense
    $stmt = $pdo->prepare("CALL AddExpense(?, ?, ?, ?, ?)");
    $stmt->execute([
        $data['user_id'],
        $data['category_id'],
        $data['amount'],
        $data['description'] ?? '',
        $data['expense_date']
    ]);
    echo json_encode(['message' => 'Expense added successfully']);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>
