const db = require('../config/database');

// Get inventory report
exports.getInventoryReport = async (req, res) => {
    try {
        const sql = `
            SELECT 
                p.product_id,
                p.name,
                p.category,
                p.price,
                s.current_quantity,
                s.reorder_level,
                (p.price * s.current_quantity) as total_value,
                CASE 
                    WHEN s.current_quantity = 0 THEN 'Out of Stock'
                    WHEN s.current_quantity <= s.reorder_level THEN 'Low Stock'
                    ELSE 'In Stock'
                END as status
            FROM PRODUCTS p
            LEFT JOIN STOCK_LEVELS s ON p.product_id = s.product_id
            ORDER BY p.name
        `;
        
        const result = await db.execute(sql);

        const report = result.rows.map(row => ({
            product_id: row[0],
            name: row[1],
            category: row[2],
            price: row[3],
            current_quantity: row[4] || 0,
            reorder_level: row[5] || 10,
            total_value: row[6] || 0,
            status: row[7]
        }));

        // Calculate summary
        const totalProducts = report.length;
        const totalValue = report.reduce((sum, item) => sum + (item.total_value || 0), 0);
        const lowStockCount = report.filter(item => item.status === 'Low Stock').length;
        const outOfStockCount = report.filter(item => item.status === 'Out of Stock').length;

        res.json({ 
            success: true,
            summary: {
                totalProducts,
                totalValue: totalValue.toFixed(2),
                lowStockCount,
                outOfStockCount
            },
            report 
        });

    } catch (error) {
        console.error('Get inventory report error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error generating inventory report',
            error: error.message 
        });
    }
};

// Get stock movements report
exports.getStockMovementsReport = async (req, res) => {
    try {
        const { startDate, endDate, productId } = req.query;

        let sql = `
            SELECT 
                sm.movement_id,
                sm.timestamp,
                p.name as product_name,
                u.username,
                sm.movement_type,
                sm.quantity,
                sm.notes
            FROM STOCK_MOVEMENTS sm
            JOIN PRODUCTS p ON sm.product_id = p.product_id
            JOIN USERS u ON sm.user_id = u.user_id
            WHERE 1=1
        `;

        const binds = {};

        if (productId) {
            sql += ' AND sm.product_id = :productId';
            binds.productId = productId;
        }

        if (startDate) {
            sql += ' AND sm.timestamp >= TO_DATE(:startDate, \'YYYY-MM-DD\')';
            binds.startDate = startDate;
        }

        if (endDate) {
            sql += ' AND sm.timestamp <= TO_DATE(:endDate, \'YYYY-MM-DD\') + 1';
            binds.endDate = endDate;
        }

        sql += ' ORDER BY sm.timestamp DESC';
        
        const result = await db.execute(sql, binds);

        const movements = result.rows.map(row => ({
            movement_id: row[0],
            timestamp: row[1],
            product_name: row[2],
            username: row[3],
            movement_type: row[4],
            quantity: row[5],
            notes: row[6]
        }));

        res.json({ 
            success: true,
            count: movements.length,
            movements 
        });

    } catch (error) {
        console.error('Get movements report error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error generating movements report',
            error: error.message 
        });
    }
};