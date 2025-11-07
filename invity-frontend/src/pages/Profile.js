import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';

function Profile() {
    const { user, logout } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [showPasswordChange, setShowPasswordChange] = useState(false);
    const [profileData, setProfileData] = useState({
        username: '',
        email: ''
    });
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        if (user) {
            setProfileData({
                username: user.username,
                email: user.email
            });
        }
    }, [user]);

    const handleProfileChange = (e) => {
        setProfileData({
            ...profileData,
            [e.target.name]: e.target.value
        });
    };

    const handlePasswordChange = (e) => {
        setPasswordData({
            ...passwordData,
            [e.target.name]: e.target.value
        });
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });

        try {
            // In a real app, you'd call an API to update profile
            // await authAPI.updateProfile(profileData);
            
            setMessage({ type: 'success', text: 'Profile updated successfully!' });
            setIsEditing(false);
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to update profile' });
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setMessage({ type: 'error', text: 'Passwords do not match' });
            return;
        }

        if (passwordData.newPassword.length < 8) {
            setMessage({ type: 'error', text: 'Password must be at least 8 characters' });
            return;
        }

        try {
            // In a real app, you'd call an API to change password
            // await authAPI.changePassword(passwordData);
            
            setMessage({ type: 'success', text: 'Password changed successfully!' });
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
            setShowPasswordChange(false);
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to change password' });
        }
    };

    return (
        <div className="container" style={{maxWidth: '800px'}}>
            <h1 style={{marginBottom: '2rem'}}>My Profile</h1>

            {message.text && (
                <div className={`alert alert-${message.type === 'success' ? 'success' : 'danger'}`}>
                    {message.text}
                </div>
            )}

            {/* Profile Information Card */}
            <div className="card" style={{marginBottom: '2rem'}}>
                <div className="card-header">Profile Information</div>
                
                <div style={{display: 'flex', alignItems: 'center', marginBottom: '2rem'}}>
                    <div style={{
                        width: '100px',
                        height: '100px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '3rem',
                        color: 'white',
                        marginRight: '2rem'
                    }}>
                        {user?.username?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <h2 style={{marginBottom: '0.5rem'}}>{user?.username}</h2>
                        <p style={{color: 'var(--text-secondary)', marginBottom: '0.5rem'}}>{user?.email}</p>
                        <span className={`badge ${
                            user?.role === 'Admin' ? 'badge-danger' :
                            user?.role === 'Manager' ? 'badge-warning' :
                            'badge-info'
                        }`}>
                            {user?.role}
                        </span>
                    </div>
                </div>

                {!isEditing ? (
                    <div>
                        <div style={{display: 'grid', gridTemplateColumns: '150px 1fr', gap: '1rem', marginBottom: '1rem'}}>
                            <strong>Username:</strong>
                            <span>{profileData.username}</span>
                            
                            <strong>Email:</strong>
                            <span>{profileData.email}</span>
                            
                            <strong>Role:</strong>
                            <span>{user?.role}</span>
                            
                            <strong>Member Since:</strong>
                            <span>{new Date().toLocaleDateString()}</span>
                        </div>
                        <button className="btn btn-primary" onClick={() => setIsEditing(true)}>
                            Edit Profile
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleUpdateProfile}>
                        <div className="form-group">
                            <label>Username</label>
                            <input
                                type="text"
                                name="username"
                                className="form-control"
                                value={profileData.username}
                                onChange={handleProfileChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Email</label>
                            <input
                                type="email"
                                name="email"
                                className="form-control"
                                value={profileData.email}
                                onChange={handleProfileChange}
                                required
                            />
                        </div>

                        <div style={{display: 'flex', gap: '1rem'}}>
                            <button type="submit" className="btn btn-success">
                                Save Changes
                            </button>
                            <button 
                                type="button" 
                                className="btn btn-secondary"
                                onClick={() => {
                                    setIsEditing(false);
                                    setProfileData({ username: user.username, email: user.email });
                                }}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                )}
            </div>

            {/* Password Change Card */}
            <div className="card">
                <div className="card-header">Security Settings</div>
                
                {!showPasswordChange ? (
                    <button 
                        className="btn btn-warning"
                        onClick={() => setShowPasswordChange(true)}
                    >
                        Change Password
                    </button>
                ) : (
                    <form onSubmit={handleChangePassword}>
                        <div className="form-group">
                            <label>Current Password</label>
                            <input
                                type="password"
                                name="currentPassword"
                                className="form-control"
                                value={passwordData.currentPassword}
                                onChange={handlePasswordChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>New Password</label>
                            <input
                                type="password"
                                name="newPassword"
                                className="form-control"
                                value={passwordData.newPassword}
                                onChange={handlePasswordChange}
                                required
                            />
                            <small style={{color: 'var(--text-light)'}}>
                                Minimum 8 characters
                            </small>
                        </div>

                        <div className="form-group">
                            <label>Confirm New Password</label>
                            <input
                                type="password"
                                name="confirmPassword"
                                className="form-control"
                                value={passwordData.confirmPassword}
                                onChange={handlePasswordChange}
                                required
                            />
                        </div>

                        <div style={{display: 'flex', gap: '1rem'}}>
                            <button type="submit" className="btn btn-success">
                                Update Password
                            </button>
                            <button 
                                type="button" 
                                className="btn btn-secondary"
                                onClick={() => {
                                    setShowPasswordChange(false);
                                    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                                }}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                )}
            </div>

            {/* Danger Zone */}
            <div className="card" style={{marginTop: '2rem', borderColor: '#ef4444'}}>
                <div className="card-header" style={{color: '#ef4444'}}>Danger Zone</div>
                <p style={{marginBottom: '1rem', color: 'var(--text-secondary)'}}>
                    Once you logout, you'll need to login again to access the system.
                </p>
                <button 
                    className="btn btn-danger"
                    onClick={() => {
                        if (window.confirm('Are you sure you want to logout?')) {
                            logout();
                        }
                    }}
                >
                    Logout from Account
                </button>
            </div>
        </div>
    );
}

export default Profile;