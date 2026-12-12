import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import CategoryBadge from '../components/CategoryBadge';

import {
  getTransactions,
  saveTransactions,
  formatCurrency
} from '../utils/finance';

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [monthFilter, setMonthFilter] = useState('');

  // Load transactions and listen for updates
  useEffect(() => {
    const loadTransactions = () => {
      setTransactions(getTransactions());
    };

    loadTransactions();

    window.addEventListener('financeDataUpdated', loadTransactions);

    return () => {
      window.removeEventListener('financeDataUpdated', loadTransactions);
    };
  }, []);

  // Get available categories
  const categories = [
    ...new Set(transactions.map((item) => item.category).filter(Boolean))
  ];

  // Filter and sort transactions
  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((transaction) => {
        const searchText = search.toLowerCase();

        const matchesSearch =
          (transaction.title || transaction.description || '')
            .toLowerCase()
            .includes(searchText) ||
          (transaction.category || '').toLowerCase().includes(searchText);

        const matchesType =
          typeFilter === 'All' || transaction.type === typeFilter;

        const matchesCategory =
          categoryFilter === 'All' ||
          transaction.category === categoryFilter;

        const matchesMonth =
          !monthFilter ||
          (transaction.date || '').startsWith(monthFilter);

        return (
          matchesSearch &&
          matchesType &&
          matchesCategory &&
          matchesMonth
        );
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [transactions, search, typeFilter, categoryFilter, monthFilter]);

  // Calculate totals
  const totalIncome = filteredTransactions
    .filter((item) => item.type === 'Income')
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const totalExpenses = filteredTransactions
    .filter((item) => item.type === 'Expense')
    .reduce((sum, item) => sum + Number(item.amount), 0);

  // Delete transaction
  const handleDelete = (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this transaction?'
    );

    if (!confirmed) return;

    const updatedTransactions = transactions.filter(
      (transaction) => transaction.id !== id
    );

    saveTransactions(updatedTransactions);
    setTransactions(updatedTransactions);
  };

  // Clear filters
  const clearFilters = () => {
    setSearch('');
    setTypeFilter('All');
    setCategoryFilter('All');
    setMonthFilter('');
  };

  return (
    <div className="transactions-page">

      <div className="page-heading">
        <div>
          <p className="page-eyebrow">FINANCIAL RECORDS</p>
          <h1>Transactions</h1>
          <p>Monitor and manage all your income and expenses.</p>
        </div>

        <Link to="/add-transaction" className="primary-button">
          + Add Transaction
        </Link>
      </div>

      {/* SUMMARY */}

      <div className="transaction-summary-grid">

        <div className="transaction-summary-card">
          <span>Total Records</span>
          <h2>{filteredTransactions.length}</h2>
          <small>Matching transactions</small>
        </div>

        <div className="transaction-summary-card">
          <span>Total Income</span>
          <h2 className="income-text">{formatCurrency(totalIncome)}</h2>
          <small>Based on current filters</small>
        </div>

        <div className="transaction-summary-card">
          <span>Total Expenses</span>
          <h2 className="expense-text">{formatCurrency(totalExpenses)}</h2>
          <small>Based on current filters</small>
        </div>

      </div>

      {/* FILTERS */}

      <section className="transactions-panel">

        <div className="transactions-toolbar">

          <div className="transaction-search">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search transactions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="All">All Types</option>
            <option value="Income">Income</option>
            <option value="Expense">Expense</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="All">All Categories</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <input
            type="month"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
          />

          <button
            type="button"
            className="clear-filters-button"
            onClick={clearFilters}
          >
            Clear
          </button>

        </div>

        {/* TRANSACTIONS TABLE */}

        <div className="transactions-table-container">

          <table className="transactions-table">

            <thead>
              <tr>
                <th>Description</th>
                <th>Category</th>
                <th>Date</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {filteredTransactions.length > 0 ? (

                filteredTransactions.map((transaction) => (

                  <tr key={transaction.id}>

                    <td>
                      <div className="table-description">
                        <strong>
                          {transaction.title || transaction.description}
                        </strong>

                        <small>
                          {transaction.description || 'No additional details'}
                        </small>
                      </div>
                    </td>

                    <td>
                      <CategoryBadge category={transaction.category} />
                    </td>

                    <td>
                      {transaction.date}
                    </td>

                    <td>
                      <span
                        className={`transaction-type ${transaction.type.toLowerCase()}`}
                      >
                        {transaction.type}
                      </span>
                    </td>

                    <td>
                      <strong
                        className={
                          transaction.type === 'Income'
                            ? 'income-text'
                            : 'expense-text'
                        }
                      >
                        {transaction.type === 'Income' ? '+' : '-'}
                        {formatCurrency(transaction.amount)}
                      </strong>
                    </td>

                    {/* EDIT AND DELETE ACTIONS */}

                    <td>
                      <div className="transaction-actions">

                        <Link
                          to="/add-transaction"
                          state={{ transaction }}
                          className="edit-button"
                        >
                          Edit
                        </Link>

                        <button
                          type="button"
                          className="delete-button"
                          onClick={() => handleDelete(transaction.id)}
                        >
                          Delete
                        </button>

                      </div>
                    </td>

                  </tr>

                ))

              ) : (

                <tr>
                  <td colSpan="6">

                    <div className="transaction-empty-state">
                      <div>₦</div>
                      <h3>No transactions found</h3>

                      <p>
                        Try changing your filters or add a new transaction.
                      </p>

                      <Link
                        to="/add-transaction"
                        className="primary-button"
                      >
                        Add Transaction
                      </Link>
                    </div>

                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

        <div className="transactions-table-footer">
          Showing {filteredTransactions.length} of {transactions.length} transactions
        </div>

      </section>

    </div>
  );
}

export default Transactions;