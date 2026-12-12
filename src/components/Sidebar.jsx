import { NavLink } from 'react-router-dom';

function Sidebar() {
  return (
    <aside className="sidebar">

      <div className="sidebar-brand">
        <div className="brand-icon">M</div>

        <div>
          <h2>Mai-INji</h2>
          <span>FINANCE PLANNER</span>
        </div>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-label">MENU</p>

        <nav className="sidebar-nav">

          <NavLink to="/" end>
            <span>▦</span> Dashboard
          </NavLink>

          <NavLink to="/transactions">
            <span>⇄</span> Transactions
          </NavLink>

          <NavLink to="/add-transaction">
            <span>＋</span> Add Transaction
          </NavLink>

          <NavLink to="/budgets">
            <span>◷</span> Budgets
          </NavLink>

          <NavLink to="/reports">
            <span>▤</span> Reports
          </NavLink>

        </nav>
      </div>

      <div className="sidebar-footer">
        <p>Personal Finance Planner</p>
        <span>Manage your money better.</span>
      </div>

    </aside>
  );
}

export default Sidebar;