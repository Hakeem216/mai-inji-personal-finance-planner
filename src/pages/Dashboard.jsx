import { useState, useEffect } from 'react';

import SummaryCard from '../components/SummaryCard';
import TransactionItem from '../components/TransactionItem';

import {
  getTransactions,
  getBudgets,
  formatCurrency
} from '../utils/finance';

function Dashboard() {
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);

  // Load and refresh dashboard data
  useEffect(() => {
    const loadDashboardData = () => {
      setTransactions(getTransactions());
      setBudgets(getBudgets());
    };

    loadDashboardData();

    window.addEventListener('financeDataUpdated', loadDashboardData);
    window.addEventListener('storage', loadDashboardData);

    return () => {
      window.removeEventListener('financeDataUpdated', loadDashboardData);
      window.removeEventListener('storage', loadDashboardData);
    };
  }, []);

  // Current month and year
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  // Filter transactions for the current month
  const monthlyTransactions = transactions.filter((transaction) => {
    if (!transaction.date) return false;

    const [year, month] = transaction.date.split('-').map(Number);

    return (
      month - 1 === currentMonth &&
      year === currentYear
    );
  });

  // Calculate monthly income
  const totalIncome = monthlyTransactions
    .filter((item) => item.type === 'Income')
    .reduce((total, item) => total + (Number(item.amount) || 0), 0);

  // Calculate monthly expenses
  const totalExpenses = monthlyTransactions
    .filter((item) => item.type === 'Expense')
    .reduce((total, item) => total + (Number(item.amount) || 0), 0);

  // Calculate balance
  const balance = totalIncome - totalExpenses;

  // Calculate combined budget
  const totalBudget = budgets.reduce(
    (total, budget) => total + (Number(budget.limit) || 0),
    0
  );

  // Calculate budget usage
  const budgetUsage = totalBudget > 0
    ? (totalExpenses / totalBudget) * 100
    : 0;

  // Calculate spending by category
  const categorySpending = monthlyTransactions
    .filter((item) => item.type === 'Expense')
    .reduce((categories, item) => {
      const category = item.category || 'Other';

      categories[category] =
        (categories[category] || 0) + (Number(item.amount) || 0);

      return categories;
    }, {});

  const categoryEntries = Object.entries(categorySpending);

  // Get the five most recent transactions
  const recentTransactions = [...transactions]
    .sort((a, b) => {
      return new Date(b.date) - new Date(a.date);
    })
    .slice(0, 5);

  // Current month name
  const monthName = today.toLocaleString('en-NG', {
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className="dashboard">

      <div className="page-heading">
        <div>
          <p className="page-eyebrow">FINANCIAL OVERVIEW</p>
          <h1>Dashboard</h1>
          <p>Welcome back! Here's your financial summary.</p>
        </div>

        <div className="current-month">
          {monthName}
        </div>
      </div>

      {/* SUMMARY CARDS */}

      <div className="summary-grid">

        <SummaryCard
          title="Total Income"
          amount={formatCurrency(totalIncome)}
          icon="↙"
          color="green"
          description="Income received this month"
        />

        <SummaryCard
          title="Total Expenses"
          amount={formatCurrency(totalExpenses)}
          icon="↗"
          color="red"
          description="Money spent this month"
        />

        <SummaryCard
          title="Current Balance"
          amount={formatCurrency(balance)}
          icon="₦"
          color="blue"
          description="Income minus expenses"
        />

        <SummaryCard
          title="Monthly Budget"
          amount={formatCurrency(totalBudget)}
          icon="◷"
          color="purple"
          description="Your combined spending limits"
        />

      </div>

      {/* BUDGET OVERVIEW */}

      <section className="dashboard-section budget-overview">

        <div className="section-header">
          <div>
            <h2>Monthly Budget Usage</h2>
            <p>Track your spending against your budget.</p>
          </div>

          <strong>{Math.round(budgetUsage)}%</strong>
        </div>

        <div className="progress-track">
          <div
            className={`progress-fill ${
              budgetUsage > 100 ? 'over-budget' : ''
            }`}
            style={{
              width: `${Math.min(budgetUsage, 100)}%`
            }}
          />
        </div>

        <div className="budget-details">
          <span>
            Spent: {formatCurrency(totalExpenses)}
          </span>

          <span>
            Budget: {formatCurrency(totalBudget)}
          </span>
        </div>

        {totalBudget > 0 && totalExpenses > totalBudget && (
          <p className="budget-warning">
            You have exceeded your combined monthly budget.
          </p>
        )}

        {totalBudget === 0 && (
          <p className="budget-warning">
            You haven't created a budget yet.
          </p>
        )}

      </section>

      {/* LOWER DASHBOARD SECTIONS */}

      <div className="dashboard-columns">

        {/* RECENT TRANSACTIONS */}

        <section className="dashboard-section recent-section">

          <div className="section-header">
            <div>
              <h2>Recent Transactions</h2>
              <p>Your latest financial activities.</p>
            </div>
          </div>

          {recentTransactions.length > 0 ? (

            <div className="recent-transactions">
              {recentTransactions.map((transaction) => (
                <TransactionItem
                  key={transaction.id}
                  transaction={transaction}
                />
              ))}
            </div>

          ) : (

            <div className="empty-state">
              <span>₦</span>
              <h3>No transactions yet</h3>
              <p>Your recent transactions will appear here.</p>
            </div>

          )}

        </section>

        {/* CATEGORY BREAKDOWN */}

        <section className="dashboard-section category-section">

          <div className="section-header">
            <div>
              <h2>Spending Breakdown</h2>
              <p>Expenses by category this month.</p>
            </div>
          </div>

          {categoryEntries.length > 0 ? (

            <div className="category-list">

              {categoryEntries.map(([category, amount]) => {
                const percentage = totalExpenses > 0
                  ? (amount / totalExpenses) * 100
                  : 0;

                return (
                  <div className="category-spending" key={category}>

                    <div className="category-spending-info">
                      <strong>{category}</strong>
                      <span>{formatCurrency(amount)}</span>
                    </div>

                    <div className="progress-track category-progress">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${percentage}%`
                        }}
                      />
                    </div>

                  </div>
                );
              })}

            </div>

          ) : (

            <div className="empty-state">
              <h3>No spending data</h3>
              <p>
                Category spending will appear when you record expenses.
              </p>
            </div>

          )}

        </section>

      </div>

    </div>
  );
}

export default Dashboard;