const db = require('../config/database');

// Get all alerts
exports.getAllAlerts = async (req, res) => {
    try {
        const sql = `
            SELECT a.alert_id, a.message, a.alert_type, a.status, a.created_at,
                   p.name as product_name, p.product_id
            FROM ALERTS a
            JOIN PRODUCTS p ON a.product_id = p.product_id
            ORDER BY a.created_at DESC
        `;
        
        const result = await db.execute(sql);

        const alerts = result.rows.map(row => ({
            alert_id: row[0],
            message: row[1],
            alert_type: row[2],
            status: row[3],
            created_at: row[4],
            product_name: row[5],
            product_id: row[6]
        }));

        res.json({ 
            success: true, 
            count: alerts.length,
            alerts 
        });

    } catch (error) {
        console.error('Get alerts error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching alerts',
            error: error.message 
        });
    }
};

// Acknowledge alert
exports.acknowledgeAlert = async (req, res) => {
    try {
        const { id } = req.params;

        const sql = `
            UPDATE ALERTS 
            SET status = 'Acknowledged'
            WHERE alert_id = :id
        `;
        
        const result = await db.execute(sql, { id }, { autoCommit: true });

        if (result.rowsAffected === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Alert not found' 
            });
        }

        res.json({ 
            success: true, 
            message: 'Alert acknowledged successfully' 
        });

    } catch (error) {
        console.error('Acknowledge alert error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error acknowledging alert',
            error: error.message 
        });
    }
};

// Delete alert
exports.deleteAlert = async (req, res) => {
    try {
        const { id } = req.params;

        const sql = 'DELETE FROM ALERTS WHERE alert_id = :id';
        const result = await db.execute(sql, { id }, { autoCommit: true });

        if (result.rowsAffected === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Alert not found' 
            });
        }

        res.json({ 
            success: true, 
            message: 'Alert deleted successfully' 
        });

    } catch (error) {
        console.error('Delete alert error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error deleting alert',
            error: error.message 
        });
    }
};