import React, { useState, useEffect } from 'react';
import { stockAPI } from '../services/api';
import { connectSocket } from '../services/socket';

function Stock() {
    const [stocks, setStocks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [selectedStock, setSelectedStock] = useState(null);
    const [updateForm, setUpdateForm] = useState({
        movement_type: 'IN',
        quantity: '',
        notes: ''
    });

    useEffect(() => {
        fetchStocks();

        // Real-time updates
        const socket = connectSocket();
        socket.on('stockChanged', () => {
            fetchStocks();
        });

        return () => {
            socket.off('stockChanged');
        };
    }, []);

    const fetchStocks = async () => {
        try {
            const response = await stockAPI.getAll();
            setStocks(response.data.stocks || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching stocks:', error);
            setLoading(false);
        }
    };

    const handleUpdateStock = (stock) => {
        setSelectedStock(stock);
        setUpdateForm({
            movement_type: 'IN',
            quantity: '',
            notes: ''
        });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await stockAPI.update(selectedStock.product_id, updateForm);
            
            // Emit socket event
            const socket = connectSocket();
            if (socket) {
                socket.emit('stockUpdate', {
                    product_id: selectedStock.product_id,
                    product_name: selectedStock.name,
                    movement_type: updateForm.movement_type,
                    quantity: updateForm.quantity
                });
            }

            alert('Stock updated successfully!');
            setShowModal(false);
            fetchStocks();
        } catch (error) {
            console.error('Error updating stock:', error);
            alert(error.response?.data?.message || 'Error updating stock');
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
            <h1 style={{marginBottom: '2rem'}}>Stock Management</h1>

            <div className="card">
                <table className="table">
                    <thead>
                        <tr>
                            <th>Product ID</th>
                            <th>Product Name</th>
                            <th>Category</th>
                            <th>Current Stock</th>
                            <th>Reorder Level</th>
                            <th>Status</th>
                            <th>Last Updated</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {stocks.map(stock => (
                            <tr key={stock.product_id}>
                                <td>{stock.product_id}</td>
                                <td>{stock.name}</td>
                                <td>{stock.category || 'N/A'}</td>
                                <td><strong>{stock.current_quantity}</strong></td>
                                <td>{stock.reorder_level}</td>
                                <td>
                                    <span className={`badge ${
                                        stock.status === 'Low Stock' ? 'badge-warning' : 'badge-success'
                                    }`}>
                                        {stock.status}
                                    </span>
                                </td>
                                <td>{stock.last_updated ? new Date(stock.last_updated).toLocaleString() : 'N/A'}</td>
                                <td>
                                    <button 
                                        className="btn btn-primary"
                                        onClick={() => handleUpdateStock(stock)}
                                    >
                                        Update Stock
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showModal && selectedStock && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 1000
                }}>
                    <div className="card" style={{width: '500px', maxWidth: '90%'}}>
                        <div className="card-header">
                            Update Stock: {selectedStock.name}
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Current Stock</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={selectedStock.current_quantity}
                                    disabled
                                />
                            </div>

                            <div className="form-group">
                                <label>Movement Type *</label>
                                <select
                                    name="movement_type"
                                    className="form-control"
                                    value={updateForm.movement_type}
                                    onChange={(e) => setUpdateForm({...updateForm, movement_type: e.target.value})}
                                    required
                                >
                                    <option value="IN">Stock In (Add)</option>
                                    <option value="OUT">Stock Out (Remove)</option>
                                    <option value="ADJUSTMENT">Adjustment (Set to)</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Quantity *</label>
                                <input
                                    type="number"
                                    name="quantity"
                                    className="form-control"
                                    value={updateForm.quantity}
                                    onChange={(e) => setUpdateForm({...updateForm, quantity: e.target.value})}
                                    min="0"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Notes</label>
                                <textarea
                                    name="notes"
                                    className="form-control"
                                    value={updateForm.notes}
                                    onChange={(e) => setUpdateForm({...updateForm, notes: e.target.value})}
                                    rows="3"
                                    placeholder="Optional notes about this stock movement"
                                />
                            </div>

                            <div style={{display: 'flex', gap: '1rem', marginTop: '1rem'}}>
                                <button type="submit" className="btn btn-success" style={{flex: 1}}>
                                    Update Stock
                                </button>
                                <button 
                                    type="button" 
                                    className="btn btn-danger" 
                                    style={{flex: 1}}
                                    onClick={() => setShowModal(false)}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Stock;