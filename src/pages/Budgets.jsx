import { useState, useEffect } from 'react';

import {
  getTransactions,
  getBudgets,
  saveBudgets,
  formatCurrency
} from '../utils/finance';

import BudgetCard from '../components/BudgetCard';

const budgetCategories = [
  'Food',
  'Transport',
  'Bills',
  'Education',
  'Entertainment'
];

// Get current month using local date
const getCurrentMonth = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');

  return `${year}-${month}`;
};

function Budgets() {
  const currentMonth = getCurrentMonth();

  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);

  const [category, setCategory] = useState('Food');
  const [limit, setLimit] = useState('');
  const [month, setMonth] = useState(currentMonth);

  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  // Load and refresh data
  useEffect(() => {
    const loadData = () => {
      setTransactions(getTransactions());
      setBudgets(getBudgets());
    };

    loadData();

    window.addEventListener('storage', loadData);
    window.addEventListener('financeDataUpdated', loadData);

    return () => {
      window.removeEventListener('storage', loadData);
      window.removeEventListener('financeDataUpdated', loadData);
    };
  }, []);

  // Display feedback messages
  const showMessage = (text, type) => {
    setMessage(text);
    setMessageType(type);
  };

  // Reset form
  const resetForm = () => {
    setCategory('Food');
    setLimit('');
    setMonth(currentMonth);
    setEditingId(null);
    setMessage('');
    setMessageType('');
  };

  // Create or update budget
  const handleSubmit = (e) => {
    e.preventDefault();

    const amount = Number(limit);

    if (!Number.isFinite(amount) || amount <= 0) {
      showMessage('Please enter a valid budget amount greater than zero.', 'error');
      return;
    }

    if (!category || !month) {
      showMessage('Please complete all required fields.', 'error');
      return;
    }

    // Prevent duplicate category budgets for the same month
    const existingBudget = budgets.find(
      (budget) =>
        budget.category === category &&
        budget.month === month &&
        budget.id !== editingId
    );

    if (existingBudget) {
      showMessage(
        'A budget already exists for this category and month.',
        'error'
      );
      return;
    }

    let updatedBudgets;

    if (editingId !== null) {
      updatedBudgets = budgets.map((budget) =>
        budget.id === editingId
          ? {
              ...budget,
              category,
              limit: amount,
              month
            }
          : budget
      );

      saveBudgets(updatedBudgets);
      setBudgets(updatedBudgets);

      showMessage('Budget updated successfully!', 'success');
    } else {
      const newBudget = {
        id: Date.now(),
        category,
        limit: amount,
        month
      };

      updatedBudgets = [...budgets, newBudget];

      saveBudgets(updatedBudgets);
      setBudgets(updatedBudgets);

      showMessage('Budget created successfully!', 'success');
    }

    setLimit('');
    setCategory('Food');
    setEditingId(null);
  };

  // Load budget details into the form
  const handleEdit = (budget) => {
    setCategory(budget.category);
    setLimit(budget.limit);
    setMonth(budget.month);
    setEditingId(budget.id);

    setMessage('');
    setMessageType('');

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // Delete budget
  const handleDelete = (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this budget?'
    );

    if (!confirmed) return;

    const updatedBudgets = budgets.filter(
      (budget) => budget.id !== id
    );

    saveBudgets(updatedBudgets);
    setBudgets(updatedBudgets);

    if (editingId === id) {
      resetForm();
    }

    showMessage('Budget deleted successfully!', 'success');
  };

  // Budgets for the selected month
  const selectedBudgets = budgets.filter(
    (budget) => budget.month === month
  );

  // Calculate spending for a particular category and month
  const getCategorySpending = (selectedCategory, selectedMonth) => {
    return transactions
      .filter((transaction) => {
        return (
          transaction.type === 'Expense' &&
          transaction.category === selectedCategory &&
          transaction.date &&
          transaction.date.startsWith(selectedMonth)
        );
      })
      .reduce(
        (total, transaction) =>
          total + (Number(transaction.amount) || 0),
        0
      );
  };

  // Calculate total budget
  const totalBudget = selectedBudgets.reduce(
    (total, budget) =>
      total + (Number(budget.limit) || 0),
    0
  );

  // Calculate total spending
  const totalSpent = selectedBudgets.reduce(
    (total, budget) =>
      total + getCategorySpending(budget.category, budget.month),
    0
  );

  // Calculate remaining balance
  const totalRemaining = totalBudget - totalSpent;

  // Count budgets exceeding their limits
  const overBudgetCount = selectedBudgets.filter((budget) => {
    const spent = getCategorySpending(
      budget.category,
      budget.month
    );

    return spent > Number(budget.limit);
  }).length;

  return (
    <div className="budgets-page">

      {/* PAGE HEADER */}

      <div className="page-heading">
        <div>
          <p className="page-eyebrow">FINANCIAL PLANNING</p>
          <h1>Budgets</h1>
          <p>Set spending limits and manage your monthly budgets.</p>
        </div>
      </div>

      {/* MONTH SELECTOR */}

      <div className="budget-month-selector">
        <label htmlFor="budget-month">
          Select Budget Month
        </label>

        <input
          id="budget-month"
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        />
      </div>

      {/* BUDGET SUMMARY */}

      <div className="budget-summary-grid">

        <div className="budget-summary-card">
          <span>Total Budget</span>
          <h2>{formatCurrency(totalBudget)}</h2>
        </div>

        <div className="budget-summary-card">
          <span>Total Spent</span>
          <h2 className="expense-text">
            {formatCurrency(totalSpent)}
          </h2>
        </div>

        <div className="budget-summary-card">
          <span>Remaining</span>
          <h2 className={totalRemaining < 0 ? 'expense-text' : 'income-text'}>
            {formatCurrency(totalRemaining)}
          </h2>
        </div>

        <div className="budget-summary-card">
          <span>Over Budget</span>
          <h2 className={overBudgetCount > 0 ? 'expense-text' : 'income-text'}>
            {overBudgetCount}
          </h2>
        </div>

      </div>

      {/* CREATE / EDIT BUDGET */}

      <section className="budget-form-panel">

        <div className="section-header">
          <div>
            <h2>
              {editingId !== null ? 'Edit Budget' : 'Create New Budget'}
            </h2>

            <p>Set a spending limit for a category.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="budget-form">

          <div className="form-group">
            <label>Category</label>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            >
              {budgetCategories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Monthly Limit (₦)</label>

            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Enter budget amount"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Budget Month</label>

            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              required
            />
          </div>

          <div className="budget-form-actions">

            <button type="submit" className="submit-button">
              {editingId !== null ? 'Update Budget' : 'Create Budget'}
            </button>

            {editingId !== null && (
              <button
                type="button"
                className="cancel-button"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}

          </div>

        </form>

        {message && (
          <div className={`form-message ${messageType}`}>
            {message}
          </div>
        )}

      </section>

      {/* BUDGET CARDS */}

      <section className="budget-list-section">

        <div className="section-header">
          <div>
            <h2>Category Budgets</h2>
            <p>Your spending limits for the selected month.</p>
          </div>
        </div>

        {selectedBudgets.length > 0 ? (

          <div className="budget-cards-grid">

            {selectedBudgets.map((budget) => {

              const spent = getCategorySpending(
                budget.category,
                budget.month
              );

              const percentage =
                Number(budget.limit) > 0
                  ? (spent / Number(budget.limit)) * 100
                  : 0;

              return (
                <BudgetCard
                  key={budget.id}
                  budget={budget}
                  spent={spent}
                  percentage={percentage}
                  remaining={Number(budget.limit) - spent}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              );
            })}

          </div>

        ) : (

          <div className="empty-state budget-empty-state">
            <h3>No budgets created yet</h3>
            <p>
              Create a category budget to start tracking your spending.
            </p>
          </div>

        )}

      </section>

    </div>
  );
}

export default Budgets;