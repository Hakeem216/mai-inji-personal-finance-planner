function SummaryCard({ title, amount, icon, color, description }) {
  return (
    <div className="summary-card">
      <div className="summary-card-top">
        <div>
          <p className="summary-title">{title}</p>
          <h2>{amount}</h2>
        </div>

        <div className={`summary-icon ${color}`}>
          {icon}
        </div>
      </div>

      <p className="summary-description">
        {description}
      </p>
    </div>
  );
}

export default SummaryCard;