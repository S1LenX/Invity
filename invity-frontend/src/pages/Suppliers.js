import React, { useState, useEffect } from 'react';
import { supplierAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import RoleGuard from '../components/RoleGuard';

function Suppliers() {
    const { user } = useAuth();
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingSupplier, setEditingSupplier] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        contact_person: '',
        email: '',
        phone: '',
        address: ''
    });

    useEffect(() => {
        fetchSuppliers();
    }, []);

    const fetchSuppliers = async () => {
        try {
            const response = await supplierAPI.getAll();
            setSuppliers(response.data.suppliers || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching suppliers:', error);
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
            if (editingSupplier) {
                await supplierAPI.update(editingSupplier.supplier_id, formData);
                alert('Supplier updated successfully!');
            } else {
                await supplierAPI.create(formData);
                alert('Supplier created successfully!');
            }
            setShowModal(false);
            resetForm();
            fetchSuppliers();
        } catch (error) {
            console.error('Error saving supplier:', error);
            alert(error.response?.data?.message || 'Error saving supplier');
        }
    };

    const handleEdit = (supplier) => {
        setEditingSupplier(supplier);
        setFormData({
            name: supplier.name,
            contact_person: supplier.contact_person || '',
            email: supplier.email || '',
            phone: supplier.phone || '',
            address: supplier.address || ''
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this supplier?')) {
            try {
                await supplierAPI.delete(id);
                alert('Supplier deleted successfully!');
                fetchSuppliers();
            } catch (error) {
                console.error('Error deleting supplier:', error);
                alert(error.response?.data?.message || 'Error deleting supplier');
            }
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            contact_person: '',
            email: '',
            phone: '',
            address: ''
        });
        setEditingSupplier(null);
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
                <h1>Suppliers Management</h1>
                <RoleGuard allowedRoles={['Admin', 'Manager']}>
                    <button 
                        className="btn btn-primary"
                        onClick={() => {
                            resetForm();
                            setShowModal(true);
                        }}
                    >
                        + Add Supplier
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
                                <th>Contact Person</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {suppliers.map(supplier => (
                                <tr key={supplier.supplier_id}>
                                    <td>{supplier.supplier_id}</td>
                                    <td><strong>{supplier.name}</strong></td>
                                    <td>{supplier.contact_person || 'N/A'}</td>
                                    <td>{supplier.email || 'N/A'}</td>
                                    <td>{supplier.phone || 'N/A'}</td>
                                    <td>
                                        <RoleGuard allowedRoles={['Admin', 'Manager']}>
                                            <button 
                                                className="btn btn-primary"
                                                onClick={() => handleEdit(supplier)}
                                            >
                                                Edit
                                            </button>
                                        </RoleGuard>
                                        <RoleGuard allowedRoles={['Admin']}>
                                            <button 
                                                className="btn btn-danger"
                                                onClick={() => handleDelete(supplier.supplier_id)}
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
                            {editingSupplier ? 'Edit Supplier' : 'Add New Supplier'}
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Supplier Name *</label>
                                <input
                                    type="text"
                                    name="name"
                                    className="form-control"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    required
                                    placeholder="Enter supplier name"
                                />
                            </div>

                            <div className="form-group">
                                <label>Contact Person</label>
                                <input
                                    type="text"
                                    name="contact_person"
                                    className="form-control"
                                    value={formData.contact_person}
                                    onChange={handleInputChange}
                                    placeholder="Contact person name"
                                />
                            </div>

                            <div className="form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    className="form-control"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    placeholder="supplier@email.com"
                                />
                            </div>

                            <div className="form-group">
                                <label>Phone</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    className="form-control"
                                    value={formData.phone}
                                    onChange={handleInputChange}
                                    placeholder="Phone number"
                                />
                            </div>

                            <div className="form-group">
                                <label>Address</label>
                                <textarea
                                    name="address"
                                    className="form-control"
                                    value={formData.address}
                                    onChange={handleInputChange}
                                    rows="3"
                                    placeholder="Full address"
                                />
                            </div>

                            <div style={{display: 'flex', gap: '1rem', marginTop: '2rem'}}>
                                <button type="submit" className="btn btn-success" style={{flex: 1}}>
                                    {editingSupplier ? 'Update Supplier' : 'Create Supplier'}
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

export default Suppliers;