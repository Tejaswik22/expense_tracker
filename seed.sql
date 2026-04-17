USE smart_finance_db;

-- Insert a default user
INSERT INTO users (username, password_hash, email) VALUES ('demo_user', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'demo@example.com');

-- Insert default categories for user 1
INSERT INTO categories (user_id, category_name) VALUES 
(1, 'Food & Dining'),
(1, 'Transportation'),
(1, 'Housing & Rent'),
(1, 'Entertainment'),
(1, 'Health & Medical'),
(1, 'Personal Care'),
(1, 'Education'),
(1, 'Gifts & Donations');

-- Insert some sample expenses for user 1
INSERT INTO expenses (user_id, category_id, amount, description, expense_date) VALUES 
(1, 1, 15.50, 'Lunch at Subway', CURDATE()),
(1, 2, 25.00, 'Uber to downtown', DATE_SUB(CURDATE(), INTERVAL 1 DAY)),
(1, 1, 45.00, 'Grocery shopping', DATE_SUB(CURDATE(), INTERVAL 2 DAY)),
(1, 3, 1200.00, 'Monthly Rent', DATE_SUB(CURDATE(), INTERVAL 10 DAY)),
(1, 4, 12.00, 'Movie ticket', DATE_SUB(CURDATE(), INTERVAL 5 DAY)),
(1, 1, 8.50, 'Coffee with friends', DATE_SUB(CURDATE(), INTERVAL 3 DAY));
