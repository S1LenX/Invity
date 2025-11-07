import React, { useState, useEffect } from 'react';
import { alertAPI } from '../services/api';
import { connectSocket } from '../services/socket';
import { useAuth } from '../context/AuthContext';
import RoleGuard from '../components/RoleGuard';

function Alerts() {
    const { user } = useAuth();
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAlerts();

        const socket = connectSocket();
        socket.on('alertGenerated', (newAlert) => {
            setAlerts(prev => [newAlert, ...prev]);
        });

        return () => {
            socket.off('alertGenerated');
        };
    }, []);

    const fetchAlerts = async () => {
        try {
            const response = await alertAPI.getAll();
            setAlerts(response.data.alerts || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching alerts:', error);
            setLoading(false);
        }
    };

    const handleAcknowledge = async (id) => {
        try {
            await alertAPI.acknowledge(id);
            alert('Alert acknowledged!');
            fetchAlerts();
        } catch (error) {
            console.error('Error acknowledging alert:', error);
            alert(error.response?.data?.message || 'Error acknowledging alert');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this alert?')) {
            try {
                await alertAPI.delete(id);
                alert('Alert deleted!');
                fetchAlerts();
            } catch (error) {
                console.error('Error deleting alert:', error);
                alert(error.response?.data?.message || 'Error deleting alert');
            }
        }
    };

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="container">
            <h1 style={{marginBottom: '2rem'}}>Alerts Management</h1>

            <div className="card">
                {alerts.length > 0 ? (
                    <div className="table-wrapper">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Alert ID</th>
                                    <th>Product</th>
                                    <th>Message</th>
                                    <th>Type</th>
                                    <th>Status</th>
                                    <th>Created At</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {alerts.map(alert => (
                                    <tr key={alert.alert_id}>
                                        <td>{alert.alert_id}</td>
                                        <td><strong>{alert.product_name}</strong></td>
                                        <td>{alert.message}</td>
                                        <td>
                                            <span className="badge badge-warning">
                                                {alert.alert_type}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`badge ${
                                                alert.status === 'Active' ? 'badge-danger' : 'badge-success'
                                            }`}>
                                                {alert.status}
                                            </span>
                                        </td>
                                        <td>{new Date(alert.created_at).toLocaleString()}</td>
                                        <td>
                                            <RoleGuard allowedRoles={['Admin', 'Manager']}>
                                                {alert.status === 'Active' && (
                                                    <button 
                                                        className="btn btn-warning"
                                                        onClick={() => handleAcknowledge(alert.alert_id)}
                                                    >
                                                        Acknowledge
                                                    </button>
                                                )}
                                                <button 
                                                    className="btn btn-danger"
                                                    onClick={() => handleDelete(alert.alert_id)}
                                                >
                                                    Delete
                                                </button>
                                            </RoleGuard>
                                            {user?.role === 'Staff' && (
                                                <span style={{color: 'var(--text-light)', fontSize: '0.875rem'}}>
                                                    View Only
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div style={{textAlign: 'center', padding: '3rem'}}>
                        <h3 style={{color: '#27ae60'}}>✓ All Clear!</h3>
                        <p style={{color: '#7f8c8d'}}>No alerts at the moment</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Alerts;