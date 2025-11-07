const twilio = require('twilio');
const db = require('../config/database');

// Initialize Twilio client
const client = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
);

const twilioNumber = process.env.TWILIO_PHONE_NUMBER;

// Send SMS
const sendSMS = async (to, message) => {
    try {
        const result = await client.messages.create({
            body: message,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: to
        });
        console.log(`✅ SMS sent to ${to}: ${result.sid}`);
        return { success: true, sid: result.sid };
    } catch (error) {
        console.error('❌ SMS send error:', error);
        return { success: false, error: error.message };
    }
};

// Parse SMS commands
const parseCommand = (message) => {
    const msg = message.trim().toUpperCase();
    const parts = msg.split(' ');
    
    const command = parts[0];
    const product = parts.slice(1, -1).join(' ');
    const quantity = parts[parts.length - 1];

    return { command, product, quantity };
};

// Handle incoming SMS
const handleIncomingSMS = async (from, message, userId) => {
    try {
        const { command, product, quantity } = parseCommand(message);

        switch (command) {
            case 'STOCK':
                return await handleStockUpdate(product, quantity, userId);
            
            case 'CHECK':
                return await handleStockCheck(product);
            
            case 'LIST':
                return await handleListProducts();
            
            case 'LOW':
                return await handleLowStockList();
            
            case 'HELP':
                return getHelpMessage();
            
            default:
                return "Invalid command. Reply HELP for instructions.";
        }
    } catch (error) {
        console.error('SMS handling error:', error);
        return "Error processing command. Please try again.";
    }
};

// Update stock via SMS
const handleStockUpdate = async (productName, quantity, userId) => {
    try {
        // Find product (case-insensitive search)
        const findProductSql = `
            SELECT product_id, name, current_quantity, reorder_level
            FROM PRODUCTS p
            LEFT JOIN STOCK_LEVELS s ON p.product_id = s.product_id
            WHERE UPPER(p.name) LIKE '%' || :name || '%'
        `;
        
        const result = await db.execute(findProductSql, { name: productName.toUpperCase() });

        if (result.rows.length === 0) {
            return `Product "${productName}" not found. Reply LIST to see all products.`;
        }

        if (result.rows.length > 1) {
            const matches = result.rows.map(r => r[1]).slice(0, 3).join(', ');
            return `Multiple products found: ${matches}. Please be more specific.`;
        }

        const productId = result.rows[0][0];
        const productFullName = result.rows[0][1];
        const currentQty = result.rows[0][2] || 0;
        const reorderLevel = result.rows[0][3] || 10;
        const newQty = parseInt(quantity);

        // Update stock
        const updateSql = `
            UPDATE STOCK_LEVELS 
            SET current_quantity = :newQty, last_updated = CURRENT_TIMESTAMP
            WHERE product_id = :productId
        `;
        
        await db.execute(updateSql, { newQty, productId }, { autoCommit: false });

        // Record movement
        const movementSql = `
            INSERT INTO STOCK_MOVEMENTS (product_id, user_id, movement_type, quantity, notes)
            VALUES (:productId, :userId, 'ADJUSTMENT', :newQty, 'Updated via SMS')
        `;
        
        await db.execute(movementSql, {
            productId,
            userId: userId || 1,
            newQty
        }, { autoCommit: true });

        let response = `✓ ${productFullName} stock updated to ${newQty} units.`;

        if (newQty <= reorderLevel) {
            response += ` ⚠️ Low stock alert! Reorder level: ${reorderLevel}`;

            // Automatically send low-stock SMS alert to manager/admin
            try {
                await sendLowStockSMS({ name: productFullName, current_quantity: newQty, reorder_level: reorderLevel });
                console.log("📩 Low stock alert SMS sent successfully");
            } catch (err) {
                console.error("❌ Failed to send low stock alert SMS:", err);
            }
        }

        return response;
    } catch (error) {
        console.error('Stock update error:', error);
        return "Error updating stock. Please try again.";
    }
};

// Check stock for a product
const handleStockCheck = async (productName) => {
    try {
        const sql = `
            SELECT p.name, s.current_quantity, s.reorder_level, p.category, p.price
            FROM PRODUCTS p
            LEFT JOIN STOCK_LEVELS s ON p.product_id = s.product_id
            WHERE UPPER(p.name) LIKE '%' || :name || '%'
        `;
        
        const result = await db.execute(sql, { name: productName.toUpperCase() });

        if (result.rows.length === 0) {
            return `Product "${productName}" not found. Reply LIST to see all products.`;
        }

        if (result.rows.length > 1) {
            const matches = result.rows.map(r => r[0]).slice(0, 3).join(', ');
            return `Multiple products found: ${matches}. Please be more specific.`;
        }

        const name = result.rows[0][0];
        const qty = result.rows[0][1] || 0;
        const reorder = result.rows[0][2] || 10;
        const category = result.rows[0][3] || 'N/A';
        const price = result.rows[0][4] || 0;

        let status = qty > reorder ? '✓ In Stock' : '⚠️ Low Stock';
        if (qty === 0) status = '❌ Out of Stock';

        return `${name}\nCategory: ${category}\nStock: ${qty} units\nReorder: ${reorder}\nPrice: ₹${price}\nStatus: ${status}`;
    } catch (error) {
        console.error('Stock check error:', error);
        return "Error checking stock. Please try again.";
    }
};

// List all products
const handleListProducts = async () => {
    try {
        const sql = `
            SELECT p.name, s.current_quantity
            FROM PRODUCTS p
            LEFT JOIN STOCK_LEVELS s ON p.product_id = s.product_id
            ORDER BY p.name
            FETCH FIRST 10 ROWS ONLY
        `;
        
        const result = await db.execute(sql);

        if (result.rows.length === 0) {
            return "No products found in inventory.";
        }

        let response = "📦 Products:\n";
        result.rows.forEach(row => {
            response += `${row[0]}: ${row[1] || 0} units\n`;
        });

        if (result.rows.length === 10) {
            response += "\n...and more. Login to web for full list.";
        }

        return response;
    } catch (error) {
        console.error('List products error:', error);
        return "Error listing products.";
    }
};

// List low stock products
const handleLowStockList = async () => {
    try {
        const sql = `
            SELECT p.name, s.current_quantity, s.reorder_level
            FROM PRODUCTS p
            JOIN STOCK_LEVELS s ON p.product_id = s.product_id
            WHERE s.current_quantity <= s.reorder_level
            ORDER BY s.current_quantity ASC
            FETCH FIRST 10 ROWS ONLY
        `;
        
        const result = await db.execute(sql);

        if (result.rows.length === 0) {
            return "✓ All products are adequately stocked!";
        }

        let response = "⚠️ Low Stock Items:\n";
        result.rows.forEach(row => {
            const name = row[0];
            const qty = row[1];
            const reorder = row[2];
            response += `${name}: ${qty}/${reorder} units\n`;
        });

        return response;
    } catch (error) {
        console.error('Low stock list error:', error);
        return "Error fetching low stock items.";
    }
};

// Help message
const getHelpMessage = () => {
    return `📱 Invity SMS Commands:

STOCK [product] [qty]
Example: STOCK RICE 50
Updates product stock to 50

CHECK [product]
Example: CHECK RICE
Shows current stock level

LIST
Shows all products

LOW
Shows low stock items

HELP
Shows this message

Note: Product names are case-insensitive`;
};

// Send low stock alert via SMS
const sendLowStockSMS = async (product) => {
    const alertMessage = `⚠️ Invity Alert: ${product.name} is low on stock. Current: ${product.current_quantity} units. Reorder level: ${product.reorder_level}`;
    return await sendSMS(process.env.ALERT_PHONE_NUMBER, alertMessage);
};

module.exports = {
    sendSMS,
    handleIncomingSMS,
    sendLowStockSMS,
    getHelpMessage
};