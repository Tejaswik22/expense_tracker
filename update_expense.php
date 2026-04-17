<?php
require_once '../includes/db_connect.php';

header('Content-Type: application/json');

$data = json_decode(file_get_contents('php://input'), true);

if (!$data || !isset($data['expense_id'], $data['category_id'], $data['amount'], $data['expense_date'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Required fields are missing']);
    exit;
}

try {
    $stmt = $pdo->prepare("UPDATE expenses SET category_id = ?, amount = ?, description = ?, expense_date = ? WHERE expense_id = ?");
    $stmt->execute([
        $data['category_id'],
        $data['amount'],
        $data['description'],
        $data['expense_date'],
        $data['expense_id']
    ]);
    echo json_encode(['message' => 'Expense updated successfully']);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>
