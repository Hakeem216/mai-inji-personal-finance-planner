import { useState, useEffect } from 'react';

import {
  getTransactions,
  formatCurrency
} from '../utils/finance';

const COLORS = [
  '#556B2F',
  '#D4AF37',
  '#39FF14',
  '#E63946',
  '#123524',
  '#A3B86C',
  '#E6B84A'
];

// Get the current month using local time
const getCurrentMonth = () => {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');

  return `${year}-${month}`;
};

// Safely convert transaction amounts to numbers
const getAmount = (amount) => {
  const value = Number(amount);

  return Number.isFinite(value) ? value : 0;
};

function Reports() {
  const [transactions, setTransactions] = useState([]);

  const [selectedMonth, setSelectedMonth] = useState(
    getCurrentMonth()
  );

  useEffect(() => {
    const loadTransactions = () => {
      setTransactions(getTransactions());
    };

    loadTransactions();

    window.addEventListener('storage', loadTransactions);
    window.addEventListener('financeDataUpdated', loadTransactions);

    return () => {
      window.removeEventListener('storage', loadTransactions);
      window.removeEventListener('financeDataUpdated', loadTransactions);
    };
  }, []);

  // Filter transactions for the selected month
  const monthlyTransactions = transactions.filter((transaction) => {
    return (
      typeof transaction.date === 'string' &&
      transaction.date.startsWith(selectedMonth)
    );
  });

  // Separate income and expenses
  const incomeTransactions = monthlyTransactions.filter(
    (transaction) => transaction.type === 'Income'
  );

  const expenseTransactions = monthlyTransactions.filter(
    (transaction) => transaction.type === 'Expense'
  );

  // Calculate monthly income
  const totalIncome = incomeTransactions.reduce(
    (total, item) => total + getAmount(item.amount),
    0
  );

  // Calculate monthly expenses
  const totalExpenses = expenseTransactions.reduce(
    (total, item) => total + getAmount(item.amount),
    0
  );

  // Calculate savings
  const netSavings = totalIncome - totalExpenses;

  const savingsRate = totalIncome > 0
    ? (netSavings / totalIncome) * 100
    : 0;

  // Calculate spending by category
  const categorySpending = expenseTransactions.reduce(
    (categories, transaction) => {
      const category = transaction.category || 'Uncategorized';

      categories[category] =
        (categories[category] || 0) + getAmount(transaction.amount);

      return categories;
    },
    {}
  );

  const categoryEntries = Object.entries(categorySpending)
    .sort((a, b) => b[1] - a[1]);

  const highestCategory = categoryEntries[0];

  // Calculate income and expense chart widths
  const maxAmount = Math.max(totalIncome, totalExpenses, 1);

  const incomePercentage = (totalIncome / maxAmount) * 100;
  const expensePercentage = (totalExpenses / maxAmount) * 100;

  // Format selected month
  const monthLabel = selectedMonth
    ? new Date(`${selectedMonth}-01T00:00:00`).toLocaleDateString(
        'en-NG',
        {
          month: 'long',
          year: 'numeric'
        }
      )
    : 'Selected Month';

  // Calculate average expense
  const averageExpense = expenseTransactions.length > 0
    ? totalExpenses / expenseTransactions.length
    : 0;

  return (
    <div className="reports-page">

      {/* HEADER */}

      <div className="page-heading">
        <div>
          <p className="page-eyebrow">FINANCIAL INSIGHTS</p>

          <h1>Reports & Analytics</h1>

          <p>
            Understand your financial performance and spending habits.
          </p>
        </div>

        <input
          type="month"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
        />
      </div>

      {/* MONTHLY SUMMARY */}

      <div className="reports-summary-grid">

        <div className="report-stat-card">
          <span>Total Income</span>

          <h2 className="income-text">
            {formatCurrency(totalIncome)}
          </h2>

          <small>Money received</small>
        </div>

        <div className="report-stat-card">
          <span>Total Expenses</span>

          <h2 className="expense-text">
            {formatCurrency(totalExpenses)}
          </h2>

          <small>Money spent</small>
        </div>

        <div className="report-stat-card">
          <span>Net Savings</span>

          <h2 className={netSavings >= 0 ? 'income-text' : 'expense-text'}>
            {formatCurrency(netSavings)}
          </h2>

          <small>Income minus expenses</small>
        </div>

        <div className="report-stat-card">
          <span>Savings Rate</span>

          <h2>{savingsRate.toFixed(1)}%</h2>

          <small>Percentage of income saved</small>
        </div>

      </div>

      {/* INCOME VS EXPENSES */}

      <section className="report-panel">

        <div className="report-section-heading">
          <div>
            <h2>Income vs Expenses</h2>

            <p>
              Financial comparison for {monthLabel}.
            </p>
          </div>
        </div>

        <div className="comparison-chart">

          <div className="comparison-item">

            <div className="comparison-label">
              <span>Income</span>

              <strong>{formatCurrency(totalIncome)}</strong>
            </div>

            <div className="comparison-track">
              <div
                className="comparison-fill income-fill"
                style={{
                  width: `${incomePercentage}%`
                }}
              />
            </div>

          </div>

          <div className="comparison-item">

            <div className="comparison-label">
              <span>Expenses</span>

              <strong>{formatCurrency(totalExpenses)}</strong>
            </div>

            <div className="comparison-track">
              <div
                className="comparison-fill expense-fill"
                style={{
                  width: `${expensePercentage}%`
                }}
              />
            </div>

          </div>

        </div>

      </section>

      {/* CATEGORY BREAKDOWN */}

      <section className="report-panel">

        <div className="report-section-heading">
          <div>
            <h2>Spending by Category</h2>

            <p>See where your money goes.</p>
          </div>

          <span className="report-count">
            {categoryEntries.length} Categories
          </span>
        </div>

        {categoryEntries.length > 0 ? (

          <div className="report-category-list">

            {categoryEntries.map(([category, amount], index) => {

              const percentage = totalExpenses > 0
                ? (amount / totalExpenses) * 100
                : 0;

              const categoryColor = COLORS[index % COLORS.length];

              return (
                <div
                  className="report-category-item"
                  key={category}
                >

                  <div className="report-category-info">

                    <div className="report-category-name">

                      <span
                        className="category-color-dot"
                        style={{
                          background: categoryColor
                        }}
                      />

                      <strong>{category}</strong>

                    </div>

                    <div className="report-category-value">

                      <strong>{formatCurrency(amount)}</strong>

                      <span>{percentage.toFixed(1)}%</span>

                    </div>

                  </div>

                  <div className="report-category-track">
                    <div
                      className="report-category-fill"
                      style={{
                        width: `${percentage}%`,
                        background: categoryColor
                      }}
                    />
                  </div>

                </div>
              );
            })}

          </div>

        ) : (

          <div className="empty-state">
            <h3>No spending data available</h3>

            <p>
              Record some expenses to generate your category report.
            </p>
          </div>

        )}

      </section>

      {/* FINANCIAL INSIGHT */}

      <section className="financial-insight">

        <div className="insight-icon">✦</div>

        <div>
          <h3>Your Financial Insight</h3>

          {monthlyTransactions.length === 0 ? (

            <p>
              There are no transactions for {monthLabel}.
              Add transactions to generate financial insights.
            </p>

          ) : (

            <>
              <p>
                {netSavings >= 0
                  ? `You have a positive balance of ${formatCurrency(netSavings)} this month.`
                  : `Your expenses exceed your income by ${formatCurrency(Math.abs(netSavings))}.`
                }
              </p>

              {highestCategory && (
                <p>
                  Your highest spending category is {highestCategory[0]},
                  accounting for {formatCurrency(highestCategory[1])}.
                </p>
              )}

              {expenseTransactions.length > 0 && (
                <p>
                  Your average expense transaction is{' '}
                  {formatCurrency(averageExpense)}.
                </p>
              )}

              {totalIncome > 0 && (
                <p>
                  You saved {savingsRate.toFixed(1)}% of your total income
                  during this month.
                </p>
              )}
            </>

          )}
        </div>

      </section>

    </div>
  );
}

export default Reports;