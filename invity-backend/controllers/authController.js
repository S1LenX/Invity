const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');

// Register new user
exports.register = async (req, res) => {
    try {
        const { username, email, password, role = 'Staff' } = req.body;

        // Validate input
        if (!username || !email || !password) {
            return res.status(400).json({ 
                success: false, 
                message: 'Please provide all required fields' 
            });
        }

        // Check if user already exists
        const checkUserSql = 'SELECT * FROM USERS WHERE email = :email OR username = :username';
        const existingUser = await db.execute(checkUserSql, { email, username });

        if (existingUser.rows.length > 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'User with this email or username already exists' 
            });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Insert new user
        const insertSql = `
            INSERT INTO USERS (username, email, password_hash, role) 
            VALUES (:username, :email, :passwordHash, :role)
        `;
        
        await db.execute(insertSql, 
            { username, email, passwordHash, role },
            { autoCommit: true }
        );

        res.status(201).json({ 
            success: true, 
            message: 'User registered successfully' 
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error during registration',
            error: error.message 
        });
    }
};

// Login user
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({ 
                success: false, 
                message: 'Please provide email and password' 
            });
        }

        // Find user
        const sql = `
            SELECT user_id, username, email, password_hash, role
            FROM USERS
            WHERE email = :email
        `;
        const result = await db.execute(sql, { email });

        if (result.rows.length === 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid credentials' 
            });
        }

        const user = {
            user_id: result.rows[0][0],
            username: result.rows[0][1],
            email: result.rows[0][2],
            password_hash: result.rows[0][3],
            role: result.rows[0][4]
        };

        // Check password
        const isMatch = await bcrypt.compare(password, user.password_hash);

        if (!isMatch) {
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid credentials' 
            });
        }

        // Create JWT token
        const payload = {
            user_id: user.user_id,
            username: user.username,
            email: user.email,
            role: user.role
        };

        const token = jwt.sign(payload, process.env.JWT_SECRET, { 
            expiresIn: '24h' 
        });

        res.json({ 
            success: true, 
            message: 'Login successful',
            token,
            user: {
                user_id: user.user_id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error during login',
            error: error.message 
        });
    }
};

// Get current user
exports.getCurrentUser = async (req, res) => {
    try {
        const sql = 'SELECT user_id, username, email, role FROM USERS WHERE user_id = :userId';
        const result = await db.execute(sql, { userId: req.user.user_id });

        if (result.rows.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'User not found' 
            });
        }

        const user = {
            user_id: result.rows[0][0],
            username: result.rows[0][1],
            email: result.rows[0][2],
            role: result.rows[0][3]
        };

        res.json({ 
            success: true, 
            user 
        });

    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error',
            error: error.message 
        });
    }
};