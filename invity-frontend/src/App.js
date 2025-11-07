import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Stock from './pages/Stock';
import Alerts from './pages/Alerts';
import Suppliers from './pages/Suppliers';
import Categories from './pages/Categories';
import Reports from './pages/Reports';
import Profile from './pages/Profile';
import EmailReports from './pages/EmailReports';
import './styles/App.css';

function ProtectedRoute({ children }) {
    const { isAuthenticated } = useAuth();
    return isAuthenticated ? children : <Navigate to="/login" />;
}

function AppLayout({ children }) {
    const { isAuthenticated } = useAuth();
    
    return (
        <div className="app">
            {isAuthenticated && <Navbar />}
            {children}
        </div>
    );
}

function App() {
    return (
        <ThemeProvider>
            <Router>
                <AuthProvider>
                    <AppLayout>
                        <Routes>
                            <Route path="/login" element={<Login />} />
                            <Route path="/register" element={<Register />} />
                            <Route 
                                path="/dashboard" 
                                element={
                                    <ProtectedRoute>
                                        <Dashboard />
                                    </ProtectedRoute>
                                } 
                            />
                            <Route 
                                path="/profile" 
                                element={
                                    <ProtectedRoute>
                                        <Profile />
                                    </ProtectedRoute>
                                } 
                            />
                            <Route 
                                path="/products" 
                                element={
                                    <ProtectedRoute>
                                        <Products />
                                    </ProtectedRoute>
                                } 
                            />
                            <Route 
                                path="/stock" 
                                element={
                                    <ProtectedRoute>
                                        <Stock />
                                    </ProtectedRoute>
                                } 
                            />
                            <Route 
                                path="/alerts" 
                                element={
                                    <ProtectedRoute>
                                        <Alerts />
                                    </ProtectedRoute>
                                } 
                            />
                            <Route 
                                path="/email-reports" 
                                element={
                                    <ProtectedRoute>
                                        <EmailReports />
                                    </ProtectedRoute>
                                } 
                            />
                            <Route 
                                path="/suppliers" 
                                element={
                                    <ProtectedRoute>
                                        <Suppliers />
                                    </ProtectedRoute>
                                } 
                            />
                            <Route 
                                path="/categories" 
                                element={
                                    <ProtectedRoute>
                                        <Categories />
                                    </ProtectedRoute>
                                } 
                            />
                            <Route 
                                path="/reports" 
                                element={
                                    <ProtectedRoute>
                                        <Reports />
                                    </ProtectedRoute>
                                } 
                            />
                            <Route path="/" element={<Navigate to="/dashboard" />} />
                            <Route path="*" element={<Navigate to="/dashboard" />} />
                        </Routes>
                    </AppLayout>
                </AuthProvider>
            </Router>
        </ThemeProvider>
    );
}

export default App;