import React from 'react';
import { Link, useNavigate } from 'react-router-dom';  // Add useNavigate here
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';

function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();  // Now this will work

    const getRoleBadgeColor = (role) => {
        switch(role) {
            case 'Admin': return 'badge-danger';
            case 'Manager': return 'badge-warning';
            case 'Staff': return 'badge-info';
            default: return 'badge-secondary';
        }
    };

    return (
        <nav className="navbar">
            <div className="navbar-brand">
                📦 Invity
            </div>
            <ul className="navbar-menu">
                <li><Link to="/dashboard">Dashboard</Link></li>
                <li><Link to="/products">Products</Link></li>
                <li><Link to="/stock">Stock</Link></li>
                <li><Link to="/alerts">Alerts</Link></li>
                <li><Link to="/suppliers">Suppliers</Link></li>
                <li><Link to="/categories">Categories</Link></li>
                <li><Link to="/reports">Reports</Link></li>
                <li><Link to="/email-reports">Email Reports</Link></li>
            </ul>
            <div className="navbar-user">
                <ThemeToggle />
                <span style={{cursor: 'pointer'}} onClick={() => navigate('/profile')}>
                    {user?.username}
                    <span className={`badge ${getRoleBadgeColor(user?.role)}`} style={{marginLeft: '0.5rem'}}>
                        {user?.role}
                    </span>
                </span>
                <button className="btn-logout" onClick={logout}>
                    Logout
                </button>
            </div>
        </nav>
    );
}

export default Navbar;