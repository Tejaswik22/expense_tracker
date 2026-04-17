document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        window.location.href = 'login.html';
        return;
    }
    const userId = user.user_id;
    let allExpenses = [];

    const expenseList = document.getElementById('expense-list');
    const totalMonthExpense = document.getElementById('total-month-expense');
    const topCategory = document.getElementById('top-category');
    const transactionCount = document.getElementById('transaction-count');
    const addExpenseBtn = document.getElementById('add-expense-btn');
    const expenseModal = document.getElementById('expense-modal');
    const closeModal = document.getElementById('close-modal');
    const expenseForm = document.getElementById('expense-form');
    const modalCategory = document.getElementById('modal-category');
    const modalTitle = document.getElementById('modal-title');
    const modalExpenseId = document.getElementById('modal-expense-id');
    const modalSubmitBtn = document.getElementById('modal-submit-btn');
    const searchInput = document.getElementById('search-input');
    const filterCategory = document.getElementById('filter-category');

    let expenseChart, categoryChart;

    loadDashboardData();
    loadCategories();

    addExpenseBtn.addEventListener('click', () => openModal());
    closeModal.addEventListener('click', () => expenseModal.classList.add('hidden'));
    if (searchInput) searchInput.addEventListener('input', applyFilters);
    if (filterCategory) filterCategory.addEventListener('change', applyFilters);

    async function loadCategories() {
        try {
            const res = await fetch(`api/get_categories.php?user_id=${userId}`);
            const categories = await res.json();
            const options = categories.map(cat => `<option value="${cat.category_id}">${cat.category_name}</option>`).join('');
            modalCategory.innerHTML = options;
            if (filterCategory) filterCategory.innerHTML = '<option value="all">All Categories</option>' + options;
        } catch (e) { console.error(e); }
    }

    async function loadDashboardData() {
        try {
            const res = await fetch(`api/get_expenses.php?user_id=${userId}`);
            allExpenses = await res.json();
            applyFilters();
        } catch (e) { console.error(e); }
    }

    function applyFilters() {
        const term = searchInput ? searchInput.value.toLowerCase() : '';
        const selectedCat = filterCategory ? filterCategory.value : 'all';

        const filtered = allExpenses.filter(e => {
            const matchesSearch = (e.description || '').toLowerCase().includes(term) || e.category_name.toLowerCase().includes(term);
            const matchesCategory = selectedCat === 'all' || e.category_id == selectedCat;
            return matchesSearch && matchesCategory;
        });

        updateSummary(filtered);
        renderExpenseList(filtered);
        renderCharts(filtered);
    }

    function updateSummary(expenses) {
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const monthlyExpenses = expenses.filter(e => {
            const date = new Date(e.expense_date);
            return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
        });
        const total = monthlyExpenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);
        totalMonthExpense.textContent = `$${total.toFixed(2)}`;
        transactionCount.textContent = expenses.length;
        const catTotals = {};
        expenses.forEach(e => catTotals[e.category_name] = (catTotals[e.category_name] || 0) + parseFloat(e.amount));
        const topCat = Object.entries(catTotals).sort((a, b) => b[1] - a[1])[0];
        topCategory.textContent = topCat ? topCat[0] : 'None';
    }

    function renderExpenseList(expenses) {
        if (expenses.length === 0) {
            expenseList.innerHTML = '<tr><td colspan="5" class="py-8 text-center text-gray-400">No transactions found.</td></tr>';
            return;
        }
        expenseList.innerHTML = expenses.map(e => `
            <tr class="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td class="py-4"><span class="px-2 py-1 bg-blue-50 text-blue-600 text-xs font-bold rounded-md">${e.category_name}</span></td>
                <td class="py-4 font-medium text-gray-700">${e.description || '-'}</td>
                <td class="py-4 text-gray-400 text-xs font-medium">${e.expense_date}</td>
                <td class="py-4 text-right font-bold text-gray-900">$${parseFloat(e.amount).toFixed(2)}</td>
                <td class="py-4 text-center">
                    <div class="flex justify-center space-x-2">
                        <button onclick="editExpense(${e.expense_id})" class="text-blue-500 hover:text-blue-700 p-1"><i class="fas fa-edit"></i></button>
                        <button onclick="deleteExpense(${e.expense_id})" class="text-red-500 hover:text-red-700 p-1"><i class="fas fa-trash"></i></button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    window.editExpense = (id) => {
        const expense = allExpenses.find(e => e.expense_id == id);
        if (expense) openModal(expense);
    };

    window.deleteExpense = async (id) => {
        if (confirm('Delete this expense?')) {
            await fetch('api/delete_expense.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ expense_id: id }) });
            loadDashboardData();
        }
    };

    function openModal(expense = null) {
        expenseModal.classList.remove('hidden');
        if (expense) {
            modalTitle.textContent = 'Edit Expense';
            modalExpenseId.value = expense.expense_id;
            modalCategory.value = expense.category_id;
            document.getElementById('modal-amount').value = expense.amount;
            document.getElementById('modal-description').value = expense.description;
            document.getElementById('modal-date').value = expense.expense_date;
            modalSubmitBtn.textContent = 'Update Expense';
        } else {
            modalTitle.textContent = 'Add New Expense';
            modalExpenseId.value = '';
            expenseForm.reset();
            document.getElementById('modal-date').valueAsDate = new Date();
            modalSubmitBtn.textContent = 'Save Expense';
        }
    }

    expenseForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = modalExpenseId.value;
        const data = { user_id: userId, category_id: modalCategory.value, amount: document.getElementById('modal-amount').value, description: document.getElementById('modal-description').value, expense_date: document.getElementById('modal-date').value };
        if (id) data.expense_id = id;
        await fetch(id ? 'api/update_expense.php' : 'api/add_expense.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
        expenseModal.classList.add('hidden');
        loadDashboardData();
    });

    function renderCharts(expenses) {
        if (expenses.length === 0) return;
        const catTotals = {};
        expenses.forEach(e => catTotals[e.category_name] = (catTotals[e.category_name] || 0) + parseFloat(e.amount));
        if (categoryChart) categoryChart.destroy();
        categoryChart = new Chart(document.getElementById('categoryChart').getContext('2d'), {
            type: 'doughnut',
            data: { labels: Object.keys(catTotals), datasets: [{ data: Object.values(catTotals), backgroundColor: ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'] }] },
            options: { responsive: true, maintainAspectRatio: false, cutout: '70%', plugins: { legend: { position: 'bottom' } } }
        });
        if (expenseChart) expenseChart.destroy();
        const last7 = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - i); return d.toISOString().split('T')[0]; }).reverse();
        const daily = last7.map(date => expenses.filter(e => e.expense_date === date).reduce((s, e) => s + parseFloat(e.amount), 0));
        expenseChart = new Chart(document.getElementById('expenseChart').getContext('2d'), {
            type: 'line',
            data: { labels: last7.map(d => d.split('-').slice(1).join('/')), datasets: [{ label: 'Daily', data: daily, borderColor: '#2563eb', tension: 0.4, fill: true, backgroundColor: 'rgba(37, 99, 235, 0.1)' }] },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
        });
    }
});
