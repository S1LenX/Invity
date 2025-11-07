const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    }
});

// Verify connection
transporter.verify((error, success) => {
    if (error) {
        console.error('❌ Email service error:', error.message);
    } else {
        console.log('✅ Email service ready');
    }
});

// Send low stock alert email
const sendLowStockAlert = async (product, recipientEmails) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_FROM,
            to: recipientEmails.join(', '),
            subject: `⚠️ Low Stock Alert: ${product.name}`,
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body {
                            font-family: Arial, sans-serif;
                            line-height: 1.6;
                            color: #333;
                        }
                        .container {
                            max-width: 600px;
                            margin: 0 auto;
                            padding: 20px;
                            background-color: #f9f9f9;
                        }
                        .header {
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            color: white;
                            padding: 20px;
                            text-align: center;
                            border-radius: 8px 8px 0 0;
                        }
                        .content {
                            background: white;
                            padding: 30px;
                            border-radius: 0 0 8px 8px;
                            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                        }
                        .alert-box {
                            background-color: #fff3cd;
                            border-left: 4px solid #ffc107;
                            padding: 15px;
                            margin: 20px 0;
                        }
                        .product-details {
                            background-color: #f8f9fa;
                            padding: 15px;
                            border-radius: 4px;
                            margin: 15px 0;
                        }
                        .detail-row {
                            display: flex;
                            justify-content: space-between;
                            padding: 8px 0;
                            border-bottom: 1px solid #dee2e6;
                        }
                        .detail-label {
                            font-weight: bold;
                            color: #666;
                        }
                        .detail-value {
                            color: #333;
                        }
                        .footer {
                            text-align: center;
                            margin-top: 20px;
                            padding-top: 20px;
                            border-top: 1px solid #dee2e6;
                            color: #666;
                            font-size: 12px;
                        }
                        .btn {
                            display: inline-block;
                            padding: 12px 24px;
                            background-color: #667eea;
                            color: white;
                            text-decoration: none;
                            border-radius: 4px;
                            margin-top: 15px;
                        }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>📦 Invity - Low Stock Alert</h1>
                        </div>
                        <div class="content">
                            <div class="alert-box">
                                <h2 style="margin-top: 0; color: #856404;">⚠️ Immediate Attention Required</h2>
                                <p>The following product has reached or fallen below its reorder level:</p>
                            </div>
                            
                            <div class="product-details">
                                <h3 style="margin-top: 0;">Product Information</h3>
                                <div class="detail-row">
                                    <span class="detail-label">Product Name:</span>
                                    <span class="detail-value"><strong>${product.name}</strong></span>
                                </div>
                                <div class="detail-row">
                                    <span class="detail-label">Product ID:</span>
                                    <span class="detail-value">#${product.product_id}</span>
                                </div>
                                <div class="detail-row">
                                    <span class="detail-label">Category:</span>
                                    <span class="detail-value">${product.category || 'N/A'}</span>
                                </div>
                                <div class="detail-row">
                                    <span class="detail-label">Current Stock:</span>
                                    <span class="detail-value" style="color: #dc3545; font-weight: bold;">${product.current_quantity} units</span>
                                </div>
                                <div class="detail-row">
                                    <span class="detail-label">Reorder Level:</span>
                                    <span class="detail-value">${product.reorder_level} units</span>
                                </div>
                                ${product.supplier_name ? `
                                <div class="detail-row">
                                    <span class="detail-label">Supplier:</span>
                                    <span class="detail-value">${product.supplier_name}</span>
                                </div>
                                ` : ''}
                            </div>
                            
                            <p><strong>Action Required:</strong> Please review and initiate reorder process for this product to prevent stockout.</p>
                            
                            <center>
                                <a href="http://localhost:3000/products" class="btn">View in Invity System</a>
                            </center>
                        </div>
                        <div class="footer">
                            <p>This is an automated email from Invity Inventory Management System</p>
                            <p>Generated on ${new Date().toLocaleString()}</p>
                        </div>
                    </div>
                </body>
                </html>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log(`✅ Low stock alert email sent for: ${product.name}`);
        return { success: true };
    } catch (error) {
        console.error('❌ Error sending low stock email:', error);
        return { success: false, error: error.message };
    }
};

// Send daily inventory report
const sendDailyInventoryReport = async (reportData, recipientEmails) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_FROM,
            to: recipientEmails.join(', '),
            subject: `📊 Daily Inventory Report - ${new Date().toLocaleDateString()}`,
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body {
                            font-family: Arial, sans-serif;
                            line-height: 1.6;
                            color: #333;
                        }
                        .container {
                            max-width: 600px;
                            margin: 0 auto;
                            padding: 20px;
                            background-color: #f9f9f9;
                        }
                        .header {
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            color: white;
                            padding: 20px;
                            text-align: center;
                            border-radius: 8px 8px 0 0;
                        }
                        .content {
                            background: white;
                            padding: 30px;
                            border-radius: 0 0 8px 8px;
                            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                        }
                        .summary-grid {
                            display: grid;
                            grid-template-columns: 1fr 1fr;
                            gap: 15px;
                            margin: 20px 0;
                        }
                        .summary-card {
                            background: #f8f9fa;
                            padding: 15px;
                            border-radius: 8px;
                            text-align: center;
                            border-left: 4px solid #667eea;
                        }
                        .summary-card.warning {
                            border-left-color: #ffc107;
                        }
                        .summary-card.danger {
                            border-left-color: #dc3545;
                        }
                        .summary-number {
                            font-size: 32px;
                            font-weight: bold;
                            color: #667eea;
                            margin: 10px 0;
                        }
                        .summary-label {
                            color: #666;
                            font-size: 14px;
                        }
                        .alert-list {
                            background-color: #fff3cd;
                            border-left: 4px solid #ffc107;
                            padding: 15px;
                            margin: 20px 0;
                        }
                        .alert-item {
                            padding: 8px 0;
                            border-bottom: 1px solid #dee2e6;
                        }
                        .footer {
                            text-align: center;
                            margin-top: 20px;
                            padding-top: 20px;
                            border-top: 1px solid #dee2e6;
                            color: #666;
                            font-size: 12px;
                        }
                        .btn {
                            display: inline-block;
                            padding: 12px 24px;
                            background-color: #667eea;
                            color: white;
                            text-decoration: none;
                            border-radius: 4px;
                            margin-top: 15px;
                        }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>📊 Daily Inventory Report</h1>
                            <p>${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                        </div>
                        <div class="content">
                            <h2>Inventory Summary</h2>
                            
                            <div class="summary-grid">
                                <div class="summary-card">
                                    <div class="summary-label">Total Products</div>
                                    <div class="summary-number">${reportData.totalProducts}</div>
                                </div>
                                <div class="summary-card">
                                    <div class="summary-label">Total Value</div>
                                    <div class="summary-number" style="font-size: 24px;">₹${reportData.totalValue}</div>
                                </div>
                                <div class="summary-card warning">
                                    <div class="summary-label">Low Stock Items</div>
                                    <div class="summary-number" style="color: #ffc107;">${reportData.lowStockCount}</div>
                                </div>
                                <div class="summary-card danger">
                                    <div class="summary-label">Out of Stock</div>
                                    <div class="summary-number" style="color: #dc3545;">${reportData.outOfStockCount}</div>
                                </div>
                            </div>
                            
                            ${reportData.lowStockProducts.length > 0 ? `
                            <div class="alert-list">
                                <h3 style="margin-top: 0;">⚠️ Products Requiring Attention</h3>
                                ${reportData.lowStockProducts.slice(0, 5).map(p => `
                                    <div class="alert-item">
                                        <strong>${p.name}</strong> - Current Stock: ${p.current_quantity} units (Reorder at: ${p.reorder_level})
                                    </div>
                                `).join('')}
                                ${reportData.lowStockProducts.length > 5 ? `
                                    <p style="margin-top: 10px; color: #666;"><em>...and ${reportData.lowStockProducts.length - 5} more items</em></p>
                                ` : ''}
                            </div>
                            ` : '<p style="color: #28a745;">✅ All products are adequately stocked!</p>'}
                            
                            <center>
                                <a href="http://localhost:3000/reports" class="btn">View Full Report</a>
                            </center>
                        </div>
                        <div class="footer">
                            <p>This is an automated daily report from Invity Inventory Management System</p>
                            <p>Generated on ${new Date().toLocaleString()}</p>
                        </div>
                    </div>
                </body>
                </html>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log('✅ Daily inventory report sent');
        return { success: true };
    } catch (error) {
        console.error('❌ Error sending daily report:', error);
        return { success: false, error: error.message };
    }
};

// Send weekly summary report
const sendWeeklySummaryReport = async (reportData, recipientEmails) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_FROM,
            to: recipientEmails.join(', '),
            subject: `📈 Weekly Inventory Summary - Week of ${new Date().toLocaleDateString()}`,
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body {
                            font-family: Arial, sans-serif;
                            line-height: 1.6;
                            color: #333;
                        }
                        .container {
                            max-width: 600px;
                            margin: 0 auto;
                            padding: 20px;
                            background-color: #f9f9f9;
                        }
                        .header {
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            color: white;
                            padding: 20px;
                            text-align: center;
                            border-radius: 8px 8px 0 0;
                        }
                        .content {
                            background: white;
                            padding: 30px;
                            border-radius: 0 0 8px 8px;
                            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                        }
                        .metric {
                            background: #f8f9fa;
                            padding: 15px;
                            margin: 10px 0;
                            border-radius: 4px;
                            display: flex;
                            justify-content: space-between;
                            align-items: center;
                        }
                        .metric-label {
                            font-weight: bold;
                            color: #666;
                        }
                        .metric-value {
                            font-size: 24px;
                            font-weight: bold;
                            color: #667eea;
                        }
                        .footer {
                            text-align: center;
                            margin-top: 20px;
                            padding-top: 20px;
                            border-top: 1px solid #dee2e6;
                            color: #666;
                            font-size: 12px;
                        }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>📈 Weekly Inventory Summary</h1>
                            <p>Week of ${new Date().toLocaleDateString()}</p>
                        </div>
                        <div class="content">
                            <h2>This Week's Activity</h2>
                            
                            <div class="metric">
                                <span class="metric-label">Total Stock Movements</span>
                                <span class="metric-value">${reportData.totalMovements || 0}</span>
                            </div>
                            
                            <div class="metric">
                                <span class="metric-label">Products Added</span>
                                <span class="metric-value">${reportData.productsAdded || 0}</span>
                            </div>
                            
                            <div class="metric">
                                <span class="metric-label">Alerts Generated</span>
                                <span class="metric-value">${reportData.alertsGenerated || 0}</span>
                            </div>
                            
                            <div class="metric">
                                <span class="metric-label">Current Total Value</span>
                                <span class="metric-value">₹${reportData.totalValue || 0}</span>
                            </div>
                            
                            <p style="margin-top: 20px;">
                                <strong>Status:</strong> ${reportData.lowStockCount > 0 ? 
                                    `⚠️ ${reportData.lowStockCount} products need attention` : 
                                    '✅ All inventory levels are healthy'}
                            </p>
                        </div>
                        <div class="footer">
                            <p>Weekly automated report from Invity Inventory Management System</p>
                        </div>
                    </div>
                </body>
                </html>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log('✅ Weekly summary report sent');
        return { success: true };
    } catch (error) {
        console.error('❌ Error sending weekly report:', error);
        return { success: false, error: error.message };
    }
};

module.exports = {
    sendLowStockAlert,
    sendDailyInventoryReport,
    sendWeeklySummaryReport
};