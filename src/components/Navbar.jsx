import { useLocation } from 'react-router-dom';

function Navbar() {
  const location = useLocation();

  const pageTitles = {
    '/': 'Dashboard',
    '/transactions': 'Transactions',
    '/add-transaction': 'Add Transaction',
    '/budgets': 'Budgets',
    '/reports': 'Reports'
  };

  return (
    <header className="top-navbar">

      <div>
        <h2>{pageTitles[location.pathname] || 'Dashboard'}</h2>
        <p>Welcome back! Here's your financial overview.</p>
      </div>

      <div className="navbar-profile">
        <div className="profile-avatar">HH</div>

        <div>
          <strong>My Account</strong>
          <span>Personal Finance</span>
        </div>
      </div>

    </header>
  );
}

export default Navbar;