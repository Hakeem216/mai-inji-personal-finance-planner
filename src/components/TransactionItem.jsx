import CategoryBadge from './CategoryBadge';
import { formatCurrency } from '../utils/finance';

function TransactionItem({ transaction }) {
  const isIncome = transaction.type === 'Income';

  return (
    <div className="transaction-item">
      <div className="transaction-info">
        <div className={`transaction-icon ${isIncome ? 'income' : 'expense'}`}>
          {isIncome ? '↙' : '↗'}
        </div>

        <div>
          <h4>{transaction.title}</h4>
          <CategoryBadge category={transaction.category} />
        </div>
      </div>

      <div className="transaction-amount">
        <strong className={isIncome ? 'income-text' : 'expense-text'}>
          {isIncome ? '+' : '-'}
          {formatCurrency(transaction.amount)}
        </strong>

        <span>
          {transaction.date}
        </span>
      </div>
    </div>
  );
}

export default TransactionItem;