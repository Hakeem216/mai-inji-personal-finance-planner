export const TRANSACTIONS_KEY = 'transactions';
export const BUDGETS_KEY = 'financeBudgets';

export const getTransactions = () => {
  return JSON.parse(localStorage.getItem(TRANSACTIONS_KEY) || '[]');
};

export const getBudgets = () => {
  return JSON.parse(localStorage.getItem(BUDGETS_KEY) || '[]');
};

export const saveTransactions = (transactions) => {
  localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));

  window.dispatchEvent(new Event('financeDataUpdated'));
};

export const saveBudgets = (budgets) => {
  localStorage.setItem(BUDGETS_KEY, JSON.stringify(budgets));

  window.dispatchEvent(new Event('financeDataUpdated'));
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(Number(amount) || 0);
};