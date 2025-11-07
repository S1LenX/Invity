import React, { useState, useEffect } from 'react';
import { productAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import RoleGuard from '../components/RoleGuard';

function Products() {
    const { user } = useAuth();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        category: '',
        description: '',
        price: '',
        initial_quantity: '',
        reorder_level: ''
    });

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const response = await productAPI.getAll();
            setProducts(response.data.products || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching products:', error);
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingProduct) {
                await productAPI.update(editingProduct.product_id, formData);
                alert('Product updated successfully!');
            } else {
                await productAPI.create(formData);
                alert('Product created successfully!');
            }
            setShowModal(false);
            resetForm();
            fetchProducts();
        } catch (error) {
            console.error('Error saving product:', error);
            alert(error.response?.data?.message || 'Error saving product');
        }
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setFormData({
            name: product.name,
            category: product.category || '',
            description: product.description || '',
            price: product.price || '',
            initial_quantity: product.current_quantity || '',
            reorder_level: product.reorder_level || ''
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                await productAPI.delete(id);
                alert('Product deleted successfully!');
                fetchProducts();
            } catch (error) {
                console.error('Error deleting product:', error);
                alert(error.response?.data?.message || 'Error deleting product');
            }
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            category: '',
            description: '',
            price: '',
            initial_quantity: '',
            reorder_level: ''
        });
        setEditingProduct(null);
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
            <div className="flex-between" style={{marginBottom: '2rem'}}>
                <h1>Products Management</h1>
                <RoleGuard allowedRoles={['Admin', 'Manager']}>
                    <button 
                        className="btn btn-primary"
                        onClick={() => {
                            resetForm();
                            setShowModal(true);
                        }}
                    >
                        + Add Product
                    </button>
                </RoleGuard>
            </div>

            <div className="card">
                <div className="table-wrapper">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Stock</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map(product => (
                                <tr key={product.product_id}>
                                    <td>{product.product_id}</td>
                                    <td><strong>{product.name}</strong></td>
                                    <td>{product.category || 'N/A'}</td>
                                    <td>₹{product.price}</td>
                                    <td><strong>{product.current_quantity}</strong></td>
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
                                    <td>
                                        <RoleGuard allowedRoles={['Admin', 'Manager']}>
                                            <button 
                                                className="btn btn-primary"
                                                onClick={() => handleEdit(product)}
                                            >
                                                Edit
                                            </button>
                                        </RoleGuard>
                                        <RoleGuard allowedRoles={['Admin']}>
                                            <button 
                                                className="btn btn-danger"
                                                onClick={() => handleDelete(product.product_id)}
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
            </div>

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content card" style={{maxWidth: '600px'}}>
                        <div className="card-header">
                            {editingProduct ? 'Edit Product' : 'Add New Product'}
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Product Name *</label>
                                <input
                                    type="text"
                                    name="name"
                                    className="form-control"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    required
                                    placeholder="Enter product name"
                                />
                            </div>

                            <div className="form-group">
                                <label>Category</label>
                                <input
                                    type="text"
                                    name="category"
                                    className="form-control"
                                    value={formData.category}
                                    onChange={handleInputChange}
                                    placeholder="e.g., Electronics, Clothing"
                                />
                            </div>

                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    name="description"
                                    className="form-control"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    rows="3"
                                    placeholder="Product description"
                                />
                            </div>

                            <div className="form-group">
                                <label>Price (₹)</label>
                                <input
                                    type="number"
                                    name="price"
                                    className="form-control"
                                    value={formData.price}
                                    onChange={handleInputChange}
                                    step="0.01"
                                    placeholder="0.00"
                                />
                            </div>

                            {!editingProduct && (
                                <>
                                    <div className="form-group">
                                        <label>Initial Quantity</label>
                                        <input
                                            type="number"
                                            name="initial_quantity"
                                            className="form-control"
                                            value={formData.initial_quantity}
                                            onChange={handleInputChange}
                                            placeholder="0"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Reorder Level</label>
                                        <input
                                            type="number"
                                            name="reorder_level"
                                            className="form-control"
                                            value={formData.reorder_level}
                                            onChange={handleInputChange}
                                            placeholder="10"
                                        />
                                    </div>
                                </>
                            )}

                            <div style={{display: 'flex', gap: '1rem', marginTop: '2rem'}}>
                                <button type="submit" className="btn btn-success" style={{flex: 1}}>
                                    {editingProduct ? 'Update Product' : 'Create Product'}
                                </button>
                                <button 
                                    type="button" 
                                    className="btn btn-secondary" 
                                    style={{flex: 1}}
                                    onClick={() => {
                                        setShowModal(false);
                                        resetForm();
                                    }}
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

export default Products;