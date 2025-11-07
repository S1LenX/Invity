import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

function EmailReports() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const sendReport = async (type) => {
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                `http://localhost:5000/api/email-reports/${type}`,
                {},
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );

            setMessage({
                type: 'success',
                text: response.data.message
            });
        } catch (error) {
            setMessage({
                type: 'error',
                text: error.response?.data?.message || 'Failed to send report'
            });
        } finally {
            setLoading(false);
        }
    };

    if (user?.role !== 'Admin' && user?.role !== 'Manager') {
        return (
            <div className="container">
                <div className="card">
                    <h2>Access Denied</h2>
                    <p>Only Admins and Managers can access email reports.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container" style={{maxWidth: '800px'}}>
            <h1 style={{marginBottom: '2rem'}}>📧 Email Reports</h1>

            {message.text && (
                <div className={`alert alert-${message.type === 'success' ? 'success' : 'danger'}`}>
                    {message.text}
                </div>
            )}

            <div className="dashboard-grid" style={{gridTemplateColumns: '1fr 1fr', marginBottom: '2rem'}}>
                <div className="card" style={{textAlign: 'center'}}>
                    <h3>📊 Daily Report</h3>
                    <p style={{color: 'var(--text-secondary)', marginBottom: '1.5rem'}}>
                        Send comprehensive daily inventory summary to all Admins and Managers
                    </p>
                    <ul style={{textAlign: 'left', marginBottom: '1.5rem', color: 'var(--text-secondary)'}}>
                        <li>Total products count</li>
                        <li>Inventory value</li>
                        <li>Low stock alerts</li>
                        <li>Out of stock items</li>
                    </ul>
                    <button 
                        className="btn btn-primary"
                        onClick={() => sendReport('daily')}
                        disabled={loading}
                        style={{width: '100%'}}
                    >
                        {loading ? 'Sending...' : 'Send Daily Report'}
                    </button>
                </div>

                <div className="card" style={{textAlign: 'center'}}>
                    <h3>📈 Weekly Summary</h3>
                    <p style={{color: 'var(--text-secondary)', marginBottom: '1.5rem'}}>
                        Send weekly activity summary to all Admins and Managers
                    </p>
                    <ul style={{textAlign: 'left', marginBottom: '1.5rem', color: 'var(--text-secondary)'}}>
                        <li>Stock movements this week</li>
                        <li>New products added</li>
                        <li>Alerts generated</li>
                        <li>Current inventory status</li>
                    </ul>
                    <button 
                        className="btn btn-success"
                        onClick={() => sendReport('weekly')}
                        disabled={loading}
                        style={{width: '100%'}}
                    >
                        {loading ? 'Sending...' : 'Send Weekly Report'}
                    </button>
                </div>
            </div>

            <div className="card">
                <div className="card-header">⚙️ Email Configuration</div>
                <p style={{marginBottom: '1rem'}}>
                    Email reports are automatically sent to all users with <strong>Admin</strong> and <strong>Manager</strong> roles.
                </p>
                <div style={{background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '4px', marginBottom: '1rem'}}>
                    <h4 style={{marginBottom: '0.5rem'}}>Current Recipients:</h4>
                    <p style={{color: 'var(--text-secondary)', marginBottom: '0.5rem'}}>
                        All Admins and Managers with valid email addresses will receive reports.
                    </p>
                </div>

                <div style={{background: '#fff3cd', border: '1px solid #ffc107', padding: '1rem', borderRadius: '4px'}}>
                    <h4 style={{marginBottom: '0.5rem', color: '#856404'}}>📌 Note:</h4>
                    <p style={{color: '#856404', marginBottom: 0}}>
                        Low stock alerts are sent automatically when inventory falls below reorder levels. 
                        Use these buttons to send on-demand reports for immediate updates.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default EmailReports;