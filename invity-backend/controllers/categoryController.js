const db = require('../config/database');
const oracledb = require('oracledb');

// Get all categories
exports.getAllCategories = async (req, res) => {
    try {
        const sql = `
            SELECT category_id, category_name, description, created_at
            FROM CATEGORIES
            ORDER BY category_name
        `;
        
        const result = await db.execute(sql);

        const categories = result.rows.map(row => ({
            category_id: row[0],
            category_name: row[1],
            description: row[2],
            created_at: row[3]
        }));

        res.json({ 
            success: true, 
            count: categories.length,
            categories 
        });

    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching categories',
            error: error.message 
        });
    }
};

// Create category
exports.createCategory = async (req, res) => {
    let connection;
    try {
        const { category_name, description } = req.body;

        if (!category_name) {
            return res.status(400).json({ 
                success: false, 
                message: 'Category name is required' 
            });
        }

        connection = await oracledb.getConnection();

        const sql = `
            INSERT INTO CATEGORIES (category_name, description)
            VALUES (:category_name, :description)
            RETURNING category_id INTO :category_id
        `;

        const result = await connection.execute(sql, {
            category_name,
            description: description || null,
            category_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
        }, { autoCommit: true });

        await connection.close();

        res.status(201).json({ 
            success: true, 
            message: 'Category created successfully',
            category_id: result.outBinds.category_id[0]
        });

    } catch (error) {
        if (connection) await connection.close();
        console.error('Create category error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error creating category',
            error: error.message 
        });
    }
};

// Update category
exports.updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { category_name, description } = req.body;

        const sql = `
            UPDATE CATEGORIES 
            SET category_name = :category_name, description = :description
            WHERE category_id = :id
        `;

        const result = await db.execute(sql, 
            { category_name, description, id },
            { autoCommit: true }
        );

        if (result.rowsAffected === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Category not found' 
            });
        }

        res.json({ 
            success: true, 
            message: 'Category updated successfully' 
        });

    } catch (error) {
        console.error('Update category error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error updating category',
            error: error.message 
        });
    }
};

// Delete category
exports.deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const sql = 'DELETE FROM CATEGORIES WHERE category_id = :id';
        const result = await db.execute(sql, { id }, { autoCommit: true });

        if (result.rowsAffected === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Category not found' 
            });
        }

        res.json({ 
            success: true, 
            message: 'Category deleted successfully' 
        });

    } catch (error) {
        console.error('Delete category error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error deleting category',
            error: error.message 
        });
    }
};