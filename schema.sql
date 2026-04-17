-- Create Database
CREATE DATABASE IF NOT EXISTS smart_finance_db;
USE smart_finance_db;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Categories Table
CREATE TABLE IF NOT EXISTS categories (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    category_name VARCHAR(50) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Expenses Table
CREATE TABLE IF NOT EXISTS expenses (
    expense_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    category_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    description VARCHAR(255),
    expense_date DATE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE CASCADE
);

-- Activity Log Table (for Triggers)
CREATE TABLE IF NOT EXISTS activity_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action VARCHAR(255),
    action_time DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- VIEWS --

-- Simplified View for Expenses
CREATE OR REPLACE VIEW user_expenses_view AS
SELECT 
    e.expense_id,
    u.username,
    c.category_name,
    e.amount,
    e.description,
    e.expense_date
FROM expenses e
JOIN users u ON e.user_id = u.user_id
JOIN categories c ON e.category_id = c.category_id;

-- Monthly Category Summary View
CREATE OR REPLACE VIEW monthly_category_summary_view AS
SELECT 
    u.user_id,
    u.username,
    c.category_name,
    MONTH(e.expense_date) AS month,
    YEAR(e.expense_date) AS year,
    SUM(e.amount) AS total_amount
FROM expenses e
JOIN users u ON e.user_id = u.user_id
JOIN categories c ON e.category_id = c.category_id
GROUP BY u.user_id, c.category_name, MONTH(e.expense_date), YEAR(e.expense_date);

-- STORED PROCEDURES --

DELIMITER //

-- Add Expense Stored Procedure
CREATE PROCEDURE AddExpense(
    IN p_user_id INT,
    IN p_category_id INT,
    IN p_amount DECIMAL(10,2),
    IN p_description VARCHAR(255),
    IN p_expense_date DATE
)
BEGIN
    INSERT INTO expenses (user_id, category_id, amount, description, expense_date)
    VALUES (p_user_id, p_category_id, p_amount, p_description, p_expense_date);
END //

-- Get Monthly Expenses for a User
CREATE PROCEDURE GetMonthlyExpenses(
    IN p_user_id INT,
    IN p_month INT,
    IN p_year INT
)
BEGIN
    SELECT 
        e.expense_id,
        c.category_name,
        e.amount,
        e.description,
        e.expense_date
    FROM expenses e
    JOIN categories c ON e.category_id = c.category_id
    WHERE e.user_id = p_user_id 
      AND MONTH(e.expense_date) = p_month 
      AND YEAR(e.expense_date) = p_year;
END //

DELIMITER ;

-- TRIGGERS --

DELIMITER //

-- Log activity after inserting an expense
CREATE TRIGGER after_expense_insert
AFTER INSERT ON expenses
FOR EACH ROW
BEGIN
    INSERT INTO activity_logs (user_id, action)
    VALUES (NEW.user_id, CONCAT('Added expense of ', NEW.amount, ' in category ', NEW.category_id));
END //

-- Log activity after deleting an expense
CREATE TRIGGER after_expense_delete
AFTER DELETE ON expenses
FOR EACH ROW
BEGIN
    INSERT INTO activity_logs (user_id, action)
    VALUES (OLD.user_id, CONCAT('Deleted expense of ', OLD.amount));
END //

DELIMITER ;
