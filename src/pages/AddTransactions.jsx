import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import {
  getTransactions,
  saveTransactions
} from '../utils/finance';

function AddTransaction() {
  const location = useLocation();
  const navigate = useNavigate();

  const editingTransaction = location.state?.transaction;

  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    category: '',
    type: 'Expense',
    date: new Date().toISOString().split('T')[0],
    description: ''
  });

  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  // Load existing transaction when editing
  useEffect(() => {
    if (editingTransaction) {
      setFormData({
        title: editingTransaction.title || '',
        amount: editingTransaction.amount || '',
        category: editingTransaction.category || '',
        type: editingTransaction.type || 'Expense',
        date: editingTransaction.date || '',
        description: editingTransaction.description || ''
      });
    }
  }, [editingTransaction]);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();

    const amount = Number(formData.amount);

    if (!formData.title.trim()) {
      setMessage('Please enter a transaction title.');
      setMessageType('error');
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setMessage('Please enter a valid amount greater than zero.');
      setMessageType('error');
      return;
    }

    if (!formData.category || !formData.date) {
      setMessage('Please complete all required fields.');
      setMessageType('error');
      return;
    }

    const transactions = getTransactions();

    const transactionData = {
      ...formData,
      title: formData.title.trim(),
      amount,
      description: formData.description.trim()
    };

    let updatedTransactions;

    // Update existing transaction
    if (editingTransaction) {
      updatedTransactions = transactions.map((transaction) =>
        transaction.id === editingTransaction.id
          ? { ...transaction, ...transactionData }
          : transaction
      );

      setMessage('Transaction updated successfully!');
    }

    // Create new transaction
    else {
      const newTransaction = {
        ...transactionData,
        id: Date.now()
      };

      updatedTransactions = [
        newTransaction,
        ...transactions
      ];

      setMessage('Transaction added successfully!');
    }

    // Save using shared finance utility
    saveTransactions(updatedTransactions);

    setMessageType('success');

    setTimeout(() => {
      navigate('/transactions');
    }, 800);
  };

  return (
    <div className="form-page">

      <div className="page-heading">
        <div>
          <p className="page-eyebrow">FINANCIAL ACTIVITY</p>

          <h1>
            {editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
          </h1>

          <p>
            Record and manage your income and expenses.
          </p>
        </div>
      </div>

      <div className="form-panel">

        <form onSubmit={handleSubmit}>

          <div className="form-grid">

            <div className="form-group">
              <label>Transaction Title *</label>

              <input
                type="text"
                name="title"
                placeholder="e.g. Monthly Salary"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Amount (₦) *</label>

              <input
                type="number"
                name="amount"
                placeholder="Enter amount"
                min="0.01"
                step="0.01"
                value={formData.amount}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Transaction Type *</label>

              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
              >
                <option value="Income">Income</option>
                <option value="Expense">Expense</option>
              </select>
            </div>

            <div className="form-group">
              <label>Category *</label>

              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="">Select category</option>
                <option value="Salary">Salary</option>
                <option value="Business">Business</option>
                <option value="Food">Food</option>
                <option value="Transport">Transport</option>
                <option value="Bills">Bills</option>
                <option value="Education">Education</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Shopping">Shopping</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Date *</label>

              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>

              <textarea
                name="description"
                placeholder="Add more details (optional)"
                value={formData.description}
                onChange={handleChange}
                rows="4"
              />
            </div>

          </div>

          {message && (
            <div className={`form-message ${messageType}`}>
              {message}
            </div>
          )}

          <div className="form-actions">

            <button
              type="button"
              className="cancel-button"
              onClick={() => navigate('/transactions')}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="submit-button"
            >
              {editingTransaction
                ? 'Update Transaction'
                : 'Save Transaction'}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}

export default AddTransaction;