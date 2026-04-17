# ExpenseTracker - Advanced Database Project

A professional Expense Tracking System built with PHP and MySQL, designed for an advanced database course.

## Features
- **User Management**: Secure registration and login (conceptual).
- **Expense Tracking**: Add, view, and manage daily expenses.
- **Categorization**: Group expenses into custom categories.
- **Visual Dashboard**: Real-time spending analysis with Chart.js.
- **Advanced DB Features**:
  - **Stored Procedures**: Used for inserting expenses (`AddExpense`) and retrieving monthly data.
  - **Triggers**: Automatic logging of insert/delete actions in `activity_logs`.
  - **Views**: Simplified reporting via `user_expenses_view` and `monthly_category_summary_view`.
  - **Relational Integrity**: Foreign keys with cascade deletes.

## Requirements
- XAMPP (Apache + MySQL/MariaDB)
- Modern Web Browser

## Installation Instructions
1. **Download and Extract**: Extract the ZIP file into your XAMPP `htdocs` folder (e.g., `C:\xampp\htdocs\expense_tracker`).
2. **Database Setup**:
   - Open XAMPP Control Panel and start **Apache** and **MySQL**.
   - Go to [http://localhost/phpmyadmin](http://localhost/phpmyadmin).
   - Create a new database named `expense_tracker`.
   - Select the database and go to the **Import** tab.
   - Choose the file `db/schema.sql` and click **Import**.
   - (Optional) Import `db/seed.sql` to populate sample data for the demo.
3. **Run the App**:
   - Open your browser and go to [http://localhost/expense_tracker](http://localhost/expense_tracker).

## Project Structure
- `api/`: PHP backend endpoints for data operations.
- `assets/`: Frontend assets (CSS via Tailwind CDN, JS logic).
- `db/`: SQL schema and seed files.
- `includes/`: Database connection configuration.
- `index.html`: Main dashboard interface.
