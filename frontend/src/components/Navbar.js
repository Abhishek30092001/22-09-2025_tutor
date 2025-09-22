import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = ({ user, onLogout }) => {
  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="logo">GreatMarks</Link>
        
        <ul className="nav-links">
          <li><Link to="/">Home</Link></li>
          <li><Link to="/find-tutors">Find Tutors</Link></li>
          {user && <li><Link to="/dashboard">Dashboard</Link></li>}
          {user && user.role === 'admin' && <li><Link to="/admin">Admin</Link></li>}
        </ul>
        
        <div className="nav-auth">
          {user ? (
            <>
              <span style={{ color: 'white', marginRight: '1rem' }}>
                Welcome, {user.full_name}
              </span>
              <button className="btn btn-outline" onClick={onLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline">Login</Link>
              <Link to="/register" className="btn btn-primary">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;