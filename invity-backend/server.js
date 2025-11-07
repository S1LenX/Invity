require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const db = require('./config/database');
const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "http://localhost:3000",
        methods: ["GET", "POST", "PUT", "DELETE"]
    }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Log all requests
app.use((req, res, next) => {
    console.log(`📨 ${req.method} ${req.path}`);
    next();
});

// Initialize database
db.initialize()
    .then(() => {
        console.log('✅ Database connected');
    })
    .catch(err => {
        console.error('❌ Database error:', err.message);
    });

// Test route
app.get('/', (req, res) => {
    res.json({ 
        success: true, 
        message: 'Invity API Server is running',
        version: '1.0.0'
    });
});

// Test auth route
app.get('/api/auth/test', (req, res) => {
    res.json({ success: true, message: 'Auth route is working!' });
});

// Import and use routes
try {
    // Import routes
    const authRoutes = require('./routes/auth');
    const productRoutes = require('./routes/products');
    const stockRoutes = require('./routes/stock');
    const alertRoutes = require('./routes/alerts');
    const supplierRoutes = require('./routes/suppliers');  // NEW
    const categoryRoutes = require('./routes/categories');  // NEW
    const reportRoutes = require('./routes/reports');  // NEW
    const smsRoutes = require('./routes/sms');
    const emailReportRoutes = require('./routes/emailReports');

    // Use routes
    app.use('/api/auth', authRoutes);
    app.use('/api/products', productRoutes);
    app.use('/api/stock', stockRoutes);
    app.use('/api/alerts', alertRoutes);
    app.use('/api/suppliers', supplierRoutes);  // NEW
    app.use('/api/categories', categoryRoutes);  // NEW
    app.use('/api/reports', reportRoutes);  // NEW
    app.use('/api/sms', smsRoutes);
    app.use('/api/email-reports', emailReportRoutes);

    console.log('✅ All routes loaded successfully');
} catch (error) {
    console.error('❌ Error loading routes:', error.message);
}

// Socket.IO
io.on('connection', (socket) => {
    console.log('🔌 Client connected:', socket.id);

    socket.on('stockUpdate', (data) => {
        socket.broadcast.emit('stockChanged', data);
    });

    socket.on('newAlert', (alert) => {
        io.emit('alertGenerated', alert);
    });

    socket.on('disconnect', () => {
        console.log('❌ Client disconnected');
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ 
        success: false, 
        message: 'Route not found',
        path: req.path
    });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════╗
║   🚀 SERVER RUNNING                   ║
║   📡 Port: ${PORT}                       ║
║   🌐 http://localhost:${PORT}           ║
╚═══════════════════════════════════════╝
    `);
});