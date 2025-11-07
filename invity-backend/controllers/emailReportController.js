const db = require('../config/database');
const emailService = require('../services/emailService');

// Send daily report manually
exports.sendDailyReport = async (req, res) => {
    try {
        // Get inventory data
        const sql = `
            SELECT 
                p.product_id, p.name, p.category, p.price,
                s.current_quantity, s.reorder_level
            FROM PRODUCTS p
            LEFT JOIN STOCK_LEVELS s ON p.product_id = s.product_id
        `;
        
        const result = await db.execute(sql);
        
        const products = result.rows.map(row => ({
            product_id: row[0],
            name: row[1],
            category: row[2],
            price: row[3],
            current_quantity: row[4] || 0,
            reorder_level: row[5] || 10
        }));

        const totalProducts = products.length;
        const totalValue = products.reduce((sum, p) => sum + (p.price * p.current_quantity), 0).toFixed(2);
        const lowStockProducts = products.filter(p => p.current_quantity <= p.reorder_level && p.current_quantity > 0);
        const outOfStockCount = products.filter(p => p.current_quantity === 0).length;

        const reportData = {
            totalProducts,
            totalValue,
            lowStockCount: lowStockProducts.length,
            outOfStockCount,
            lowStockProducts
        };

        // Get admin and manager emails
        const emailSql = "SELECT email FROM USERS WHERE role IN ('Admin', 'Manager') AND email IS NOT NULL";
        const emailResult = await db.execute(emailSql);
        const recipientEmails = emailResult.rows.map(row => row[0]);

        if (recipientEmails.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No recipient emails found'
            });
        }

        // Send email
        const result2 = await emailService.sendDailyInventoryReport(reportData, recipientEmails);

        if (result2.success) {
            res.json({
                success: true,
                message: `Daily report sent to ${recipientEmails.length} recipients`,
                recipients: recipientEmails
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Failed to send email',
                error: result2.error
            });
        }

    } catch (error) {
        console.error('Error sending daily report:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating report',
            error: error.message
        });
    }
};

// Send weekly summary
exports.sendWeeklyReport = async (req, res) => {
    try {
        // Get inventory data
        const inventorySql = `
            SELECT 
                p.product_id, p.name, p.price,
                s.current_quantity, s.reorder_level
            FROM PRODUCTS p
            LEFT JOIN STOCK_LEVELS s ON p.product_id = s.product_id
        `;
        
        const invResult = await db.execute(inventorySql);
        
        const products = invResult.rows.map(row => ({
            product_id: row[0],
            name: row[1],
            price: row[2],
            current_quantity: row[3] || 0,
            reorder_level: row[4] || 10
        }));

        const totalValue = products.reduce((sum, p) => sum + (p.price * p.current_quantity), 0).toFixed(2);
        const lowStockCount = products.filter(p => p.current_quantity <= p.reorder_level && p.current_quantity > 0).length;

        // Get movements count (last 7 days)
        const movementsSql = `
            SELECT COUNT(*) as count
            FROM STOCK_MOVEMENTS
            WHERE timestamp >= SYSDATE - 7
        `;
        const movementsResult = await db.execute(movementsSql);
        const totalMovements = movementsResult.rows[0][0];

        // Get alerts count (last 7 days)
        const alertsSql = `
            SELECT COUNT(*) as count
            FROM ALERTS
            WHERE created_at >= SYSDATE - 7
        `;
        const alertsResult = await db.execute(alertsSql);
        const alertsGenerated = alertsResult.rows[0][0];

        const reportData = {
            totalMovements,
            productsAdded: 0, // You can track this if needed
            alertsGenerated,
            totalValue,
            lowStockCount
        };

        // Get recipient emails
        const emailSql = "SELECT email FROM USERS WHERE role IN ('Admin', 'Manager') AND email IS NOT NULL";
        const emailResult = await db.execute(emailSql);
        const recipientEmails = emailResult.rows.map(row => row[0]);

        if (recipientEmails.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No recipient emails found'
            });
        }

        // Send email
        const result2 = await emailService.sendWeeklySummaryReport(reportData, recipientEmails);

        if (result2.success) {
            res.json({
                success: true,
                message: `Weekly report sent to ${recipientEmails.length} recipients`,
                recipients: recipientEmails
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Failed to send email',
                error: result2.error
            });
        }

    } catch (error) {
        console.error('Error sending weekly report:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating report',
            error: error.message
        });
    }
};