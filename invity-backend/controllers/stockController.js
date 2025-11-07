const oracledb = require('oracledb');
const emailService = require('../services/emailService');
const smsService = require('../services/smsService');
const db = require('../config/database');

// Get all stock levels
exports.getAllStock = async (req, res) => {
    try {
        const sql = `
            SELECT p.product_id, p.name, p.category, 
                   s.current_quantity, s.reorder_level, s.last_updated
            FROM PRODUCTS p
            LEFT JOIN STOCK_LEVELS s ON p.product_id = s.product_id
            ORDER BY s.current_quantity ASC
        `;
        
        const result = await db.execute(sql);

        const stocks = result.rows.map(row => ({
            product_id: row[0],
            name: row[1],
            category: row[2],
            current_quantity: row[3] || 0,
            reorder_level: row[4] || 10,
            last_updated: row[5],
            status: (row[3] || 0) <= (row[4] || 10) ? 'Low Stock' : 'Normal'
        }));

        res.json({ 
            success: true, 
            count: stocks.length,
            stocks 
        });

    } catch (error) {
        console.error('Get stock error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching stock levels',
            error: error.message 
        });
    }
};

// Update stock quantity - OPTIMIZED VERSION WITH SMS
exports.updateStock = async (req, res) => {
    let connection;
    try {
        const { id } = req.params;
        const { quantity, movement_type, notes } = req.body;

        if (!quantity || !movement_type) {
            return res.status(400).json({
                success: false,
                message: 'Quantity and movement type are required'
            });
        }

        // ✅ Use connection pool
        connection = await oracledb.getConnection();

        // ✅ Fetch ALL data in ONE query to reduce round trips
        const getDataSql = `
            SELECT 
                s.current_quantity, 
                s.reorder_level, 
                p.name,
                p.category
            FROM STOCK_LEVELS s
            JOIN PRODUCTS p ON s.product_id = p.product_id
            WHERE s.product_id = :id
        `;
        const dataResult = await connection.execute(getDataSql, { id });

        if (dataResult.rows.length === 0) {
            await connection.close();
            return res.status(404).json({
                success: false,
                message: 'Stock record not found'
            });
        }

        const currentQuantity = dataResult.rows[0][0];
        const reorderLevel = dataResult.rows[0][1];
        const productName = dataResult.rows[0][2];
        const productCategory = dataResult.rows[0][3];

        let newQuantity;

        // Calculate new quantity
        if (movement_type === 'IN') {
            newQuantity = currentQuantity + parseInt(quantity);
        } else if (movement_type === 'OUT') {
            newQuantity = currentQuantity - parseInt(quantity);
            if (newQuantity < 0) {
                await connection.close();
                return res.status(400).json({
                    success: false,
                    message: 'Insufficient stock quantity'
                });
            }
        } else if (movement_type === 'ADJUSTMENT') {
            newQuantity = parseInt(quantity);
        } else {
            await connection.close();
            return res.status(400).json({
                success: false,
                message: 'Invalid movement type'
            });
        }

        // ✅ Update stock level
        const updateSql = `
            UPDATE STOCK_LEVELS 
            SET current_quantity = :newQuantity, 
                last_updated = CURRENT_TIMESTAMP
            WHERE product_id = :id
        `;
        await connection.execute(updateSql, { newQuantity, id }, { autoCommit: false });

        // ✅ Record stock movement
        const movementSql = `
            INSERT INTO STOCK_MOVEMENTS (product_id, user_id, movement_type, quantity, notes)
            VALUES (:product_id, :user_id, :movement_type, :quantity, :notes)
        `;
        await connection.execute(movementSql, {
            product_id: id,
            user_id: req.user?.user_id || 1,
            movement_type,
            quantity,
            notes: notes || null
        }, { autoCommit: false });

        // ✅ If low stock, create alert
        let shouldSendAlerts = false;
        if (newQuantity <= reorderLevel) {
            const alertSql = `
                INSERT INTO ALERTS (product_id, message, alert_type, status)
                VALUES (:product_id, :message, 'Low Stock', 'Active')
            `;
            const alertMessage = `Low stock alert: ${productName} has only ${newQuantity} units remaining`;

            await connection.execute(alertSql, {
                product_id: id,
                message: alertMessage
            }, { autoCommit: false });

            shouldSendAlerts = true;
        }

        // ✅ Commit BEFORE sending notifications (don't block DB transaction)
        await connection.commit();
        await connection.close();
        connection = null;

        // ✅ Send response immediately
        res.json({
            success: true,
            message: 'Stock updated successfully',
            new_quantity: newQuantity
        });

        // ✅ Send email & SMS AFTER response (async, non-blocking)
        if (shouldSendAlerts) {
            // Run notifications in background
            sendNotifications(id, productName, newQuantity, reorderLevel, productCategory);
        }

    } catch (error) {
        console.error('Update stock error:', error);
        if (connection) {
            try { 
                await connection.rollback(); 
                await connection.close();
            } catch (e) {
                console.error('Rollback error:', e);
            }
        }
        res.status(500).json({
            success: false,
            message: 'Error updating stock',
            error: error.message
        });
    }
};

// ✅ Helper function to send notifications (runs in background)
async function sendNotifications(productId, productName, currentQuantity, reorderLevel, category) {
    let tempConnection;
    try {
        tempConnection = await oracledb.getConnection();

        // === 1️⃣ Fetch emails ===
        const getUserEmailsSql = `
            SELECT email FROM USERS 
            WHERE role IN ('Admin', 'Manager') 
            AND email IS NOT NULL
        `;
        const emailResult = await tempConnection.execute(getUserEmailsSql);
        const recipientEmails = emailResult.rows.map(row => row[0]);

        // === 2️⃣ Fetch phone numbers ===
        const getPhonesSql = `
            SELECT phone FROM USERS 
            WHERE role IN ('Admin', 'Manager') 
            AND phone IS NOT NULL
        `;
        const phoneResult = await tempConnection.execute(getPhonesSql);
        const phoneNumbers = phoneResult.rows.map(row => row[0]);

        // === 3️⃣ Send Email Alerts (fire and forget) ===
        if (recipientEmails.length > 0) {
            emailService.sendLowStockAlert({
                product_id: productId,
                name: productName,
                current_quantity: currentQuantity,
                reorder_level: reorderLevel,
                category: category
            }, recipientEmails).catch(err => {
                console.warn('⚠️ Email send failed (non-critical):', err.message);
            });
        }

        // === 4️⃣ Send SMS Alerts with delay to avoid carrier blocks ===
        if (phoneNumbers.length > 0) {
            for (const phone of phoneNumbers) {
                try {
                    await smsService.sendLowStockSMS({
                        name: productName,
                        current_quantity: currentQuantity,
                        reorder_level: reorderLevel
                    }, phone);
                    
                    // Add 2-second delay between SMS to avoid carrier rate limiting
                    if (phoneNumbers.length > 1) {
                        await new Promise(resolve => setTimeout(resolve, 2000));
                    }
                } catch (err) {
                    console.warn(`⚠️ SMS send failed to ${phone}:`, err.message);
                }
            }
        }

    } catch (err) {
        console.error('❌ Notification send error:', err);
    } finally {
        if (tempConnection) {
            try {
                await tempConnection.close();
            } catch (e) {
                console.error('Error closing notification connection:', e);
            }
        }
    }
}

// Get stock movements history
exports.getStockMovements = async (req, res) => {
    try {
        const { id } = req.params;

        const sql = `
            SELECT sm.movement_id, sm.movement_type, sm.quantity, sm.notes, sm.timestamp,
                   u.username, p.name
            FROM STOCK_MOVEMENTS sm
            JOIN USERS u ON sm.user_id = u.user_id
            JOIN PRODUCTS p ON sm.product_id = p.product_id
            WHERE sm.product_id = :id
            ORDER BY sm.timestamp DESC
        `;
        
        const result = await db.execute(sql, { id });

        const movements = result.rows.map(row => ({
            movement_id: row[0],
            movement_type: row[1],
            quantity: row[2],
            notes: row[3],
            timestamp: row[4],
            username: row[5],
            product_name: row[6]
        }));

        res.json({ 
            success: true, 
            count: movements.length,
            movements 
        });

    } catch (error) {
        console.error('Get movements error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching stock movements',
            error: error.message 
        });
    }
};