import React, { useState, useEffect } from 'react';
import { reportAPI } from '../services/api';

function Reports() {
    const [activeTab, setActiveTab] = useState('inventory');
    const [inventoryReport, setInventoryReport] = useState(null);
    const [movementsReport, setMovementsReport] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({
        startDate: '',
        endDate: '',
        productId: ''
    });

    useEffect(() => {
        if (activeTab === 'inventory') {
            fetchInventoryReport();
        } else {
            fetchMovementsReport();
        }
    }, [activeTab]);

    const fetchInventoryReport = async () => {
        setLoading(true);
        try {
            const response = await reportAPI.getInventoryReport();
            setInventoryReport(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching inventory report:', error);
            setLoading(false);
        }
    };

    const fetchMovementsReport = async () => {
        setLoading(true);
        try {
            const response = await reportAPI.getMovementsReport(filters);
            setMovementsReport(response.data.movements || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching movements report:', error);
            setLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        setFilters({
            ...filters,
            [e.target.name]: e.target.value
        });
    };

    const applyFilters = () => {
        fetchMovementsReport();
    };

    const exportToCSV = (data, filename) => {
        const csv = convertToCSV(data);
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
    };

    const convertToCSV = (data) => {
        if (!data || data.length === 0) return '';
        const headers = Object.keys(data[0]).join(',');
        const rows = data.map(row => Object.values(row).join(',')).join('\n');
        return `${headers}\n${rows}`;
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
            <h1 style={{marginBottom: '2rem'}}>Reports & Analytics</h1>

            {/* Tab Navigation */}
            <div style={{
                display: 'flex',
                gap: '1rem',
                marginBottom: '2rem',
                borderBottom: '2px solid var(--border-color)'
            }}>
                <button
                    className={`btn ${activeTab === 'inventory' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setActiveTab('inventory')}
                    style={{borderRadius: '8px 8px 0 0'}}
                >
                    📊 Inventory Report
                </button>
                <button
                    className={`btn ${activeTab === 'movements' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setActiveTab('movements')}
                    style={{borderRadius: '8px 8px 0 0'}}
                >
                    📈 Stock Movements
                </button>
            </div>

            {/* Inventory Report Tab */}
            {activeTab === 'inventory' && inventoryReport && (
                <>
                    {/* Summary Cards */}
                    <div className="dashboard-grid" style={{marginBottom: '2rem'}}>
                        <div className="stat-card success">
                            <div className="stat-label">Total Products</div>
                            <div className="stat-number">{inventoryReport.summary.totalProducts}</div>
                        </div>
                        <div className="stat-card info">
                            <div className="stat-label">Total Inventory Value</div>
                            <div className="stat-number">₹{inventoryReport.summary.totalValue}</div>
                        </div>
                        <div className="stat-card warning">
                            <div className="stat-label">Low Stock Items</div>
                            <div className="stat-number">{inventoryReport.summary.lowStockCount}</div>
                        </div>
                        <div className="stat-card" style={{background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'}}>
                            <div className="stat-label">Out of Stock</div>
                            <div className="stat-number">{inventoryReport.summary.outOfStockCount}</div>
                        </div>
                    </div>

                    <div className="card">
                        <div className="flex-between" style={{marginBottom: '1rem'}}>
                            <div className="card-header" style={{marginBottom: 0}}>Detailed Inventory Report</div>
                            <button 
                                className="btn btn-primary"
                                onClick={() => exportToCSV(inventoryReport.report, 'inventory_report')}
                            >
                                📥 Export CSV
                            </button>
                        </div>
                        <div className="table-wrapper">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Product ID</th>
                                        <th>Name</th>
                                        <th>Category</th>
                                        <th>Price</th>
                                        <th>Quantity</th>
                                        <th>Reorder Level</th>
                                        <th>Total Value</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {inventoryReport.report.map(item => (
                                        <tr key={item.product_id}>
                                            <td>{item.product_id}</td>
                                            <td><strong>{item.name}</strong></td>
                                            <td>{item.category || 'N/A'}</td>
                                            <td>₹{item.price}</td>
                                            <td><strong>{item.current_quantity}</strong></td>
                                            <td>{item.reorder_level}</td>
                                            <td>₹{item.total_value.toFixed(2)}</td>
                                            <td>
                                                <span className={`badge ${
                                                    item.status === 'Out of Stock' ? 'badge-danger' :
                                                    item.status === 'Low Stock' ? 'badge-warning' :
                                                    'badge-success'
                                                }`}>
                                                    {item.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}

            {/* Stock Movements Tab */}
            {activeTab === 'movements' && (
                <>
                    {/* Filters */}
                    <div className="card" style={{marginBottom: '2rem'}}>
                        <h3 style={{marginBottom: '1rem'}}>Filters</h3>
                        <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem'}}>
                            <div className="form-group" style={{marginBottom: 0}}>
                                <label>Start Date</label>
                                <input
                                    type="date"
                                    name="startDate"
                                    className="form-control"
                                    value={filters.startDate}
                                    onChange={handleFilterChange}
                                />
                            </div>
                            <div className="form-group" style={{marginBottom: 0}}>
                                <label>End Date</label>
                                <input
                                    type="date"
                                    name="endDate"
                                    className="form-control"
                                    value={filters.endDate}
                                    onChange={handleFilterChange}
                                />
                            </div>
                            <div className="form-group" style={{marginBottom: 0}}>
                                <label>Product ID</label>
                                <input
                                    type="number"
                                    name="productId"
                                    className="form-control"
                                    value={filters.productId}
                                    onChange={handleFilterChange}
                                    placeholder="Enter product ID"
                                />
                            </div>
                            <div style={{display: 'flex', alignItems: 'flex-end'}}>
                                <button 
                                    className="btn btn-primary" 
                                    onClick={applyFilters}
                                    style={{width: '100%'}}
                                >
                                    Apply Filters
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <div className="flex-between" style={{marginBottom: '1rem'}}>
                            <div className="card-header" style={{marginBottom: 0}}>
                                Stock Movements History ({movementsReport.length} records)
                            </div>
                            <button 
                                className="btn btn-primary"
                                onClick={() => exportToCSV(movementsReport, 'stock_movements')}
                            >
                                📥 Export CSV
                            </button>
                        </div>
                        <div className="table-wrapper">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Date & Time</th>
                                        <th>Product</th>
                                        <th>User</th>
                                        <th>Type</th>
                                        <th>Quantity</th>
                                        <th>Notes</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {movementsReport.map(movement => (
                                        <tr key={movement.movement_id}>
                                            <td>{movement.movement_id}</td>
                                            <td>{new Date(movement.timestamp).toLocaleString()}</td>
                                            <td><strong>{movement.product_name}</strong></td>
                                            <td>{movement.username}</td>
                                            <td>
                                                <span className={`badge ${
                                                    movement.movement_type === 'IN' ? 'badge-success' :
                                                    movement.movement_type === 'OUT' ? 'badge-danger' :
                                                    'badge-info'
                                                }`}>
                                                    {movement.movement_type}
                                                </span>
                                            </td>
                                            <td><strong>{movement.quantity}</strong></td>
                                            <td>{movement.notes || '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

export default Reports;