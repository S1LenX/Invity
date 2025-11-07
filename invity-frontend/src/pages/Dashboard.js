import React, { useState, useEffect } from 'react';
import { productAPI, stockAPI, alertAPI } from '../services/api';
import { connectSocket } from '../services/socket';
import { useNavigate } from 'react-router-dom';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { useTheme } from '../context/ThemeContext';

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
);

function Dashboard() {
    const navigate = useNavigate();
    const { theme } = useTheme();
    const [stats, setStats] = useState({
        totalProducts: 0,
        lowStockItems: 0,
        totalAlerts: 0,
        outOfStock: 0
    });
    const [recentAlerts, setRecentAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [modalData, setModalData] = useState({ title: '', products: [] });
    const [allProducts, setAllProducts] = useState([]);
    const [chartData, setChartData] = useState({
        categoryDistribution: null,
        stockStatus: null,
        topProducts: null
    });

    useEffect(() => {
        fetchDashboardData();
        
        const socket = connectSocket();
        
        socket.on('stockChanged', () => {
            fetchDashboardData();
        });

        socket.on('alertGenerated', (alert) => {
            setRecentAlerts(prev => [alert, ...prev].slice(0, 5));
        });

        return () => {
            socket.off('stockChanged');
            socket.off('alertGenerated');
        };
    }, [theme]);

    const fetchDashboardData = async () => {
        try {
            const [productsRes, stockRes, alertsRes] = await Promise.all([
                productAPI.getAll(),
                stockAPI.getAll(),
                alertAPI.getAll()
            ]);

            const products = productsRes.data.products || [];
            const stocks = stockRes.data.stocks || [];
            const alerts = alertsRes.data.alerts || [];

            setAllProducts(products);

            const lowStock = stocks.filter(s => s.current_quantity <= s.reorder_level && s.current_quantity > 0).length;
            const outStock = stocks.filter(s => s.current_quantity === 0).length;

            setStats({
                totalProducts: products.length,
                lowStockItems: lowStock,
                totalAlerts: alerts.filter(a => a.status === 'Active').length,
                outOfStock: outStock
            });

            setRecentAlerts(alerts.slice(0, 5));
            generateChartData(products);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            setLoading(false);
        }
    };

    const generateChartData = (products) => {
        // Category Distribution Chart
        const categoryCount = {};
        products.forEach(p => {
            const cat = p.category || 'Uncategorized';
            categoryCount[cat] = (categoryCount[cat] || 0) + 1;
        });

        const categoryDistribution = {
            labels: Object.keys(categoryCount),
            datasets: [{
                label: 'Products by Category',
                data: Object.values(categoryCount),
                backgroundColor: [
                    'rgba(102, 126, 234, 0.8)',
                    'rgba(118, 75, 162, 0.8)',
                    'rgba(237, 100, 166, 0.8)',
                    'rgba(255, 154, 158, 0.8)',
                    'rgba(250, 208, 196, 0.8)',
                ],
                borderColor: [
                    'rgba(102, 126, 234, 1)',
                    'rgba(118, 75, 162, 1)',
                    'rgba(237, 100, 166, 1)',
                    'rgba(255, 154, 158, 1)',
                    'rgba(250, 208, 196, 1)',
                ],
                borderWidth: 2
            }]
        };

        // Stock Status Chart
        const inStock = products.filter(p => p.current_quantity > p.reorder_level).length;
        const lowStock = products.filter(p => p.current_quantity <= p.reorder_level && p.current_quantity > 0).length;
        const outOfStock = products.filter(p => p.current_quantity === 0).length;

        const stockStatus = {
            labels: ['In Stock', 'Low Stock', 'Out of Stock'],
            datasets: [{
                label: 'Stock Status',
                data: [inStock, lowStock, outOfStock],
                backgroundColor: [
                    'rgba(46, 213, 115, 0.8)',
                    'rgba(255, 159, 67, 0.8)',
                    'rgba(255, 107, 107, 0.8)',
                ],
                borderColor: [
                    'rgba(46, 213, 115, 1)',
                    'rgba(255, 159, 67, 1)',
                    'rgba(255, 107, 107, 1)',
                ],
                borderWidth: 2
            }]
        };

        // Top Products by Stock Value
        const topProducts = products
            .map(p => ({
                name: p.name,
                value: (p.price || 0) * (p.current_quantity || 0)
            }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 5);

        const topProductsChart = {
            labels: topProducts.map(p => p.name),
            datasets: [{
                label: 'Stock Value (₹)',
                data: topProducts.map(p => p.value),
                backgroundColor: 'rgba(102, 126, 234, 0.8)',
                borderColor: 'rgba(102, 126, 234, 1)',
                borderWidth: 2
            }]
        };

        setChartData({
            categoryDistribution,
            stockStatus,
            topProducts: topProductsChart
        });
    };

    const handleStatClick = (type) => {
        let filteredProducts = [];
        let title = '';

        switch(type) {
            case 'total':
                filteredProducts = allProducts;
                title = 'All Products';
                break;
            case 'lowStock':
                filteredProducts = allProducts.filter(p => 
                    p.current_quantity <= p.reorder_level && p.current_quantity > 0
                );
                title = 'Low Stock Products';
                break;
            case 'outOfStock':
                filteredProducts = allProducts.filter(p => p.current_quantity === 0);
                title = 'Out of Stock Products';
                break;
            case 'alerts':
                navigate('/alerts');
                return;
            default:
                return;
        }

        setModalData({ title, products: filteredProducts });
        setShowModal(true);
    };

    const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            position: 'top',
            labels: {
                color: getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim() || '#333',
                font: {
                    size: 12
                }
            }
        },
        tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.9)',
            titleColor: '#fff',
            bodyColor: '#fff',
            padding: 12,
            cornerRadius: 8,
            borderColor: 'rgba(255, 255, 255, 0.1)',
            borderWidth: 1
        }
    },
    scales: {
        y: {
            beginAtZero: true,
            ticks: {
                color: getComputedStyle(document.documentElement).getPropertyValue('--text-secondary').trim() || '#666'
            },
            grid: {
                color: getComputedStyle(document.documentElement).getPropertyValue('--border-color').trim() || '#ddd'
            }
        },
        x: {
            ticks: {
                color: getComputedStyle(document.documentElement).getPropertyValue('--text-secondary').trim() || '#666'
            },
            grid: {
                color: getComputedStyle(document.documentElement).getPropertyValue('--border-color').trim() || '#ddd'
            }
        }
    }
};

    const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            position: 'right',
            labels: {
                color: getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim() || '#333',
                font: {
                    size: 12
                },
                padding: 15
            }
        },
        tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.9)',
            titleColor: '#fff',
            bodyColor: '#fff',
            padding: 12,
            cornerRadius: 8,
            borderColor: 'rgba(255, 255, 255, 0.1)',
            borderWidth: 1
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
            <h1 style={{marginBottom: '2rem'}}>📊 Dashboard Analytics</h1>

            {/* Stats Cards */}
            <div className="dashboard-grid">
                <div 
                    className="stat-card success" 
                    onClick={() => handleStatClick('total')}
                    style={{cursor: 'pointer', transition: 'transform 0.2s'}}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-8px) scale(1.02)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0) scale(1)'}
                >
                    <div className="stat-icon">📦</div>
                    <div className="stat-label">Total Products</div>
                    <div className="stat-number">{stats.totalProducts}</div>
                    <div className="stat-change">Click to view all</div>
                </div>

                <div 
                    className="stat-card warning"
                    onClick={() => handleStatClick('lowStock')}
                    style={{cursor: 'pointer', transition: 'transform 0.2s'}}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-8px) scale(1.02)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0) scale(1)'}
                >
                    <div className="stat-icon">⚠️</div>
                    <div className="stat-label">Low Stock Items</div>
                    <div className="stat-number">{stats.lowStockItems}</div>
                    <div className="stat-change">Click to view details</div>
                </div>

                <div 
                    className="stat-card info"
                    onClick={() => handleStatClick('alerts')}
                    style={{cursor: 'pointer', transition: 'transform 0.2s'}}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-8px) scale(1.02)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0) scale(1)'}
                >
                    <div className="stat-icon">🔔</div>
                    <div className="stat-label">Active Alerts</div>
                    <div className="stat-number">{stats.totalAlerts}</div>
                    <div className="stat-change">Click to manage</div>
                </div>

                <div 
                    className="stat-card danger"
                    onClick={() => handleStatClick('outOfStock')}
                    style={{
                        background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)',
                        cursor: 'pointer',
                        transition: 'transform 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-8px) scale(1.02)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0) scale(1)'}
                >
                    <div className="stat-icon">🚫</div>
                    <div className="stat-label">Out of Stock</div>
                    <div className="stat-number">{stats.outOfStock}</div>
                    <div className="stat-change">Click to view items</div>
                </div>
            </div>

            {/* Charts Section */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
                gap: '1.5rem',
                marginBottom: '2rem'
            }}>
                {/* Category Distribution Chart */}
                <div className="card">
                    <div className="card-header">📊 Products by Category</div>
                    <div style={{height: '300px', padding: '1rem'}}>
                        {chartData.categoryDistribution && (
                            <Doughnut data={chartData.categoryDistribution} options={doughnutOptions} />
                        )}
                    </div>
                </div>

                {/* Stock Status Chart */}
                <div className="card">
                    <div className="card-header">📈 Stock Status Overview</div>
                    <div style={{height: '300px', padding: '1rem'}}>
                        {chartData.stockStatus && (
                            <Doughnut data={chartData.stockStatus} options={doughnutOptions} />
                        )}
                    </div>
                </div>
            </div>

            {/* Top Products Chart */}
            <div className="card" style={{marginBottom: '2rem'}}>
                <div className="card-header">💰 Top 5 Products by Stock Value</div>
                <div style={{height: '350px', padding: '1rem'}}>
                    {chartData.topProducts && (
                        <Bar data={chartData.topProducts} options={chartOptions} />
                    )}
                </div>
            </div>

            {/* Recent Alerts Table */}
            <div className="card">
                <div className="card-header">🔔 Recent Alerts</div>
                {recentAlerts.length > 0 ? (
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Message</th>
                                <th>Status</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentAlerts.map(alert => (
                                <tr key={alert.alert_id}>
                                    <td><strong>{alert.product_name}</strong></td>
                                    <td>{alert.message}</td>
                                    <td>
                                        <span className={`badge ${
                                            alert.status === 'Active' ? 'badge-danger' : 'badge-success'
                                        }`}>
                                            {alert.status}
                                        </span>
                                    </td>
                                    <td>{new Date(alert.created_at).toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <p style={{textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)'}}>
                        ✅ No alerts - All inventory levels are healthy!
                    </p>
                )}
            </div>

            {/* Product Details Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content card" style={{maxWidth: '900px', maxHeight: '80vh', overflow: 'auto'}} onClick={(e) => e.stopPropagation()}>
                        <div className="card-header">{modalData.title} ({modalData.products.length})</div>
                        {modalData.products.length > 0 ? (
                            <div className="table-wrapper">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Name</th>
                                            <th>Category</th>
                                            <th>Current Stock</th>
                                            <th>Reorder Level</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {modalData.products.map(product => (
                                            <tr key={product.product_id}>
                                                <td>{product.product_id}</td>
                                                <td><strong>{product.name}</strong></td>
                                                <td>{product.category || 'N/A'}</td>
                                                <td><strong>{product.current_quantity}</strong></td>
                                                <td>{product.reorder_level}</td>
                                                <td>
                                                    <span className={`badge ${
                                                        product.current_quantity === 0 ? 'badge-danger' :
                                                        product.current_quantity <= product.reorder_level ? 'badge-warning' :
                                                        'badge-success'
                                                    }`}>
                                                        {product.current_quantity === 0 ? 'Out of Stock' :
                                                         product.current_quantity <= product.reorder_level ? 'Low Stock' :
                                                         'In Stock'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p style={{textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)'}}>
                                No products found
                            </p>
                        )}
                        <div style={{marginTop: '1rem', textAlign: 'right'}}>
                            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Dashboard;