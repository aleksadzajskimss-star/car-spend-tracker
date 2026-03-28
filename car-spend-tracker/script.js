const form = document.getElementById('expense-form');
const expenseList = document.getElementById('expense-list');
const totalSpent = document.getElementById('total-spent');
const fuelTotal = document.getElementById('fuel-total');
const maintenanceTotal = document.getElementById('maintenance-total');
const insuranceTotal = document.getElementById('insurance-total');
const clearButton = document.getElementById('clear-expenses');

const STORAGE_KEY = 'carExpenseTrackerExpenses';
let expenses = [];

function loadExpenses() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      expenses = JSON.parse(raw);
    } catch (error) {
      expenses = [];
    }
  }
}

function saveExpenses() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

function formatMoney(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

function updateSummary() {
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const fuel = expenses.filter(e => e.category === 'Fuel').reduce((sum, expense) => sum + expense.amount, 0);
  const maintenance = expenses.filter(e => e.category === 'Maintenance').reduce((sum, expense) => sum + expense.amount, 0);
  const insurance = expenses.filter(e => e.category === 'Insurance').reduce((sum, expense) => sum + expense.amount, 0);

  totalSpent.textContent = formatMoney(total);
  fuelTotal.textContent = formatMoney(fuel);
  maintenanceTotal.textContent = formatMoney(maintenance);
  insuranceTotal.textContent = formatMoney(insurance);
}

function renderExpenses() {
  expenseList.innerHTML = '';
  if (expenses.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = 'No expenses yet. Add your first entry.';
    expenseList.appendChild(empty);
    return;
  }

  expenses.slice().reverse().forEach((expense, index) => {
    const item = document.createElement('div');
    item.className = 'expense-item';

    const row1 = document.createElement('div');
    row1.className = 'item-row';
    row1.innerHTML = `
      <strong>${expense.category}</strong>
      <span>${formatMoney(expense.amount)}</span>
    `;

    const row2 = document.createElement('div');
    row2.className = 'item-row';
    row2.innerHTML = `
      <span>${expense.date}</span>
      <button class="delete-button" data-index="${expenses.length - 1 - index}">Delete</button>
    `;

    const notes = document.createElement('p');
    notes.textContent = expense.notes || 'No notes';
    notes.style.margin = '0';
    notes.style.color = 'var(--muted)';

    item.append(row1, notes, row2);
    expenseList.appendChild(item);
  });
}

function addExpense(event) {
  event.preventDefault();

  const date = document.getElementById('date').value;
  const category = document.getElementById('category').value;
  const amount = Number(document.getElementById('amount').value);
  const notes = document.getElementById('notes').value.trim();

  if (!date || !category || !amount || amount <= 0) {
    return;
  }

  expenses.push({ date, category, amount, notes });
  saveExpenses();
  renderExpenses();
  updateSummary();
  form.reset();
}

function deleteExpense(index) {
  expenses.splice(index, 1);
  saveExpenses();
  renderExpenses();
  updateSummary();
}

function clearExpenses() {
  if (!confirm('Clear all expenses? This cannot be undone.')) {
    return;
  }
  expenses = [];
  saveExpenses();
  renderExpenses();
  updateSummary();
}

expenseList.addEventListener('click', event => {
  if (event.target.matches('.delete-button')) {
    const index = Number(event.target.dataset.index);
    deleteExpense(index);
  }
});

form.addEventListener('submit', addExpense);
clearButton.addEventListener('click', clearExpenses);

loadExpenses();
updateSummary();
renderExpenses();
