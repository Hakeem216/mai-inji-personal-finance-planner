import { formatCurrency } from '../utils/finance';

function BudgetCard({
  budget,
  spent,
  percentage,
  remaining,
  onEdit,
  onDelete
}) {
  const isOverBudget = percentage > 100;

  const progressWidth = Math.min(percentage, 100);

  return (
    <div className="budget-card">

      <div className="budget-card-header">
        <div>
          <span className="budget-card-label">CATEGORY</span>
          <h3>{budget.category}</h3>
        </div>

        <span className={`budget-status ${isOverBudget ? 'over' : 'within'}`}>
          {isOverBudget ? 'Over Budget' : 'Within Budget'}
        </span>
      </div>

      <div className="budget-amounts">
        <div>
          <span>Spent</span>
          <strong>{formatCurrency(spent)}</strong>
        </div>

        <div>
          <span>Budget Limit</span>
          <strong>{formatCurrency(budget.limit)}</strong>
        </div>
      </div>

      <div className="budget-progress-track">
        <div
          className={`budget-progress-fill ${isOverBudget ? 'over-budget' : ''}`}
          style={{ width: `${progressWidth}%` }}
        />
      </div>

      <div className="budget-progress-info">
        <span>{Math.round(percentage)}% used</span>

        <span className={remaining < 0 ? 'expense-text' : 'income-text'}>
          {remaining < 0 ? 'Exceeded by ' : 'Remaining: '}
          {formatCurrency(Math.abs(remaining))}
        </span>
      </div>

      <div className="budget-card-actions">

        <button
          className="edit-button"
          onClick={() => onEdit(budget)}
        >
          Edit
        </button>

        <button
          className="delete-button"
          onClick={() => onDelete(budget.id)}
        >
          Delete
        </button>

      </div>

    </div>
  );
}

export default BudgetCard;