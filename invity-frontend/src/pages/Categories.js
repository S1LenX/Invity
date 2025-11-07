import React, { useState, useEffect } from 'react';
import { categoryAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import RoleGuard from '../components/RoleGuard';

function Categories() {
    const { user } = useAuth();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [formData, setFormData] = useState({
        category_name: '',
        description: ''
    });

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const response = await categoryAPI.getAll();
            setCategories(response.data.categories || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching categories:', error);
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
            if (editingCategory) {
                await categoryAPI.update(editingCategory.category_id, formData);
                alert('Category updated successfully!');
            } else {
                await categoryAPI.create(formData);
                alert('Category created successfully!');
            }
            setShowModal(false);
            resetForm();
            fetchCategories();
        } catch (error) {
            console.error('Error saving category:', error);
            alert(error.response?.data?.message || 'Error saving category');
        }
    };

    const handleEdit = (category) => {
        setEditingCategory(category);
        setFormData({
            category_name: category.category_name,
            description: category.description || ''
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this category?')) {
            try {
                await categoryAPI.delete(id);
                alert('Category deleted successfully!');
                fetchCategories();
            } catch (error) {
                console.error('Error deleting category:', error);
                alert(error.response?.data?.message || 'Error deleting category');
            }
        }
    };

    const resetForm = () => {
        setFormData({
            category_name: '',
            description: ''
        });
        setEditingCategory(null);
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
                <h1>Categories Management</h1>
                <RoleGuard allowedRoles={['Admin', 'Manager']}>
                    <button 
                        className="btn btn-primary"
                        onClick={() => {
                            resetForm();
                            setShowModal(true);
                        }}
                    >
                        + Add Category
                    </button>
                </RoleGuard>
            </div>

            <div className="dashboard-grid">
                {categories.map(category => (
                    <div key={category.category_id} className="card" style={{padding: '1.5rem'}}>
                        <h3 style={{marginBottom: '0.5rem', color: 'var(--primary-color)'}}>
                            {category.category_name}
                        </h3>
                        <p style={{color: 'var(--text-secondary)', marginBottom: '1rem', minHeight: '3rem'}}>
                            {category.description || 'No description'}
                        </p>
                        <div style={{display: 'flex', gap: '0.5rem'}}>
                            <RoleGuard allowedRoles={['Admin', 'Manager']}>
                                <button 
                                    className="btn btn-primary"
                                    onClick={() => handleEdit(category)}
                                    style={{flex: 1}}
                                >
                                    Edit
                                </button>
                            </RoleGuard>
                            <RoleGuard allowedRoles={['Admin']}>
                                <button 
                                    className="btn btn-danger"
                                    onClick={() => handleDelete(category.category_id)}
                                    style={{flex: 1}}
                                >
                                    Delete
                                </button>
                            </RoleGuard>
                        </div>
                    </div>
                ))}
            </div>

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content card" style={{maxWidth: '500px'}}>
                        <div className="card-header">
                            {editingCategory ? 'Edit Category' : 'Add New Category'}
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Category Name *</label>
                                <input
                                    type="text"
                                    name="category_name"
                                    className="form-control"
                                    value={formData.category_name}
                                    onChange={handleInputChange}
                                    required
                                    placeholder="Enter category name"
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
                                    placeholder="Category description"
                                />
                            </div>

                            <div style={{display: 'flex', gap: '1rem', marginTop: '2rem'}}>
                                <button type="submit" className="btn btn-success" style={{flex: 1}}>
                                    {editingCategory ? 'Update' : 'Create'}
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

export default Categories;