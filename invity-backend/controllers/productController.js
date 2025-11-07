const oracledb = require('oracledb');
const db = require('../config/database');

// Get all products
exports.getAllProducts = async (req, res) => {
    try {
        const sql = `
            SELECT p.product_id, p.name, p.category, p.description, p.price, 
                   s.current_quantity, s.reorder_level, s.last_updated
            FROM PRODUCTS p
            LEFT JOIN STOCK_LEVELS s ON p.product_id = s.product_id
            ORDER BY p.product_id DESC
        `;
        
        const result = await db.execute(sql);

        const products = result.rows.map(row => ({
            product_id: row[0],
            name: row[1],
            category: row[2],
            description: row[3],
            price: row[4],
            current_quantity: row[5] || 0,
            reorder_level: row[6] || 10,
            last_updated: row[7]
        }));

        res.json({ 
            success: true, 
            count: products.length,
            products 
        });

    } catch (error) {
        console.error('Get products error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching products',
            error: error.message 
        });
    }
};

// Get single product
exports.getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        const sql = `
            SELECT p.product_id, p.name, p.category, p.description, p.price, p.created_at,
                   s.current_quantity, s.reorder_level, s.last_updated
            FROM PRODUCTS p
            LEFT JOIN STOCK_LEVELS s ON p.product_id = s.product_id
            WHERE p.product_id = :id
        `;
        
        const result = await db.execute(sql, { id });

        if (result.rows.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Product not found' 
            });
        }

        const product = {
            product_id: result.rows[0][0],
            name: result.rows[0][1],
            category: result.rows[0][2],
            description: result.rows[0][3],
            price: result.rows[0][4],
            created_at: result.rows[0][5],
            current_quantity: result.rows[0][6] || 0,
            reorder_level: result.rows[0][7] || 10,
            last_updated: result.rows[0][8]
        };

        res.json({ 
            success: true, 
            product 
        });

    } catch (error) {
        console.error('Get product error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching product',
            error: error.message 
        });
    }
};

// Create new product
exports.createProduct = async (req, res) => {
    let connection;
    try {
        const { name, category, description, price, initial_quantity = 0, reorder_level = 10 } = req.body;

        if (!name) {
            return res.status(400).json({ 
                success: false, 
                message: 'Product name is required' 
            });
        }

        connection = await oracledb.getConnection();

        // Insert product and get ID
        const productResult = await connection.execute(
            `INSERT INTO PRODUCTS (name, category, description, price) 
             VALUES (:name, :category, :description, :price)
             RETURNING product_id INTO :product_id`,
            {
                name,
                category: category || null,
                description: description || null,
                price: price || 0,
                product_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
            },
            { autoCommit: false }
        );

        const newProductId = productResult.outBinds.product_id[0];

        // Insert stock level
        await connection.execute(
            `INSERT INTO STOCK_LEVELS (product_id, current_quantity, reorder_level) 
             VALUES (:product_id, :current_quantity, :reorder_level)`,
            {
                product_id: newProductId,
                current_quantity: initial_quantity,
                reorder_level
            },
            { autoCommit: false }
        );

        await connection.commit();
        await connection.close();

        res.status(201).json({ 
            success: true, 
            message: 'Product created successfully',
            product_id: newProductId
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
            await connection.close();
        }
        console.error('Create product error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error creating product',
            error: error.message 
        });
    }
};

// Update product
exports.updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, category, description, price } = req.body;

        const sql = `
            UPDATE PRODUCTS 
            SET name = :name, category = :category, description = :description, price = :price
            WHERE product_id = :id
        `;

        const result = await db.execute(sql, 
            { name, category, description, price, id },
            { autoCommit: true }
        );

        if (result.rowsAffected === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Product not found' 
            });
        }

        res.json({ 
            success: true, 
            message: 'Product updated successfully' 
        });

    } catch (error) {
        console.error('Update product error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error updating product',
            error: error.message 
        });
    }
};

// Delete product
exports.deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const sql = 'DELETE FROM PRODUCTS WHERE product_id = :id';
        const result = await db.execute(sql, { id }, { autoCommit: true });

        if (result.rowsAffected === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Product not found' 
            });
        }

        res.json({ 
            success: true, 
            message: 'Product deleted successfully' 
        });

    } catch (error) {
        console.error('Delete product error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error deleting product',
            error: error.message 
        });
    }
};