const db = require('../config/database');
const oracledb = require('oracledb');

// Get all suppliers
exports.getAllSuppliers = async (req, res) => {
    try {
        const sql = `
            SELECT supplier_id, name, contact_person, email, phone, address, created_at
            FROM SUPPLIERS
            ORDER BY name
        `;
        
        const result = await db.execute(sql);

        const suppliers = result.rows.map(row => ({
            supplier_id: row[0],
            name: row[1],
            contact_person: row[2],
            email: row[3],
            phone: row[4],
            address: row[5],
            created_at: row[6]
        }));

        res.json({ 
            success: true, 
            count: suppliers.length,
            suppliers 
        });

    } catch (error) {
        console.error('Get suppliers error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching suppliers',
            error: error.message 
        });
    }
};

// Create supplier
exports.createSupplier = async (req, res) => {
    let connection;
    try {
        const { name, contact_person, email, phone, address } = req.body;

        if (!name) {
            return res.status(400).json({ 
                success: false, 
                message: 'Supplier name is required' 
            });
        }

        connection = await oracledb.getConnection();

        const sql = `
            INSERT INTO SUPPLIERS (name, contact_person, email, phone, address)
            VALUES (:name, :contact_person, :email, :phone, :address)
            RETURNING supplier_id INTO :supplier_id
        `;

        const result = await connection.execute(sql, {
            name,
            contact_person: contact_person || null,
            email: email || null,
            phone: phone || null,
            address: address || null,
            supplier_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
        }, { autoCommit: true });

        await connection.close();

        res.status(201).json({ 
            success: true, 
            message: 'Supplier created successfully',
            supplier_id: result.outBinds.supplier_id[0]
        });

    } catch (error) {
        if (connection) await connection.close();
        console.error('Create supplier error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error creating supplier',
            error: error.message 
        });
    }
};

// Update supplier
exports.updateSupplier = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, contact_person, email, phone, address } = req.body;

        const sql = `
            UPDATE SUPPLIERS 
            SET name = :name, contact_person = :contact_person, 
                email = :email, phone = :phone, address = :address
            WHERE supplier_id = :id
        `;

        const result = await db.execute(sql, 
            { name, contact_person, email, phone, address, id },
            { autoCommit: true }
        );

        if (result.rowsAffected === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Supplier not found' 
            });
        }

        res.json({ 
            success: true, 
            message: 'Supplier updated successfully' 
        });

    } catch (error) {
        console.error('Update supplier error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error updating supplier',
            error: error.message 
        });
    }
};

// Delete supplier
exports.deleteSupplier = async (req, res) => {
    try {
        const { id } = req.params;

        const sql = 'DELETE FROM SUPPLIERS WHERE supplier_id = :id';
        const result = await db.execute(sql, { id }, { autoCommit: true });

        if (result.rowsAffected === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Supplier not found' 
            });
        }

        res.json({ 
            success: true, 
            message: 'Supplier deleted successfully' 
        });

    } catch (error) {
        console.error('Delete supplier error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error deleting supplier',
            error: error.message 
        });
    }
};