const smsService = require('../services/smsService');

// Handle incoming SMS from Twilio
exports.handleIncomingSMS = async (req, res) => {
    try {
        const { From, Body } = req.body;
        
        console.log(`📱 SMS received from ${From}: ${Body}`);

        // For demo, use user ID 1 (Admin). In production, map phone to user
        const userId = 1;
        
        // Process command
        const responseMessage = await smsService.handleIncomingSMS(From, Body, userId);
        
        // Send response using TwiML
        const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Message>${responseMessage}</Message>
</Response>`;

        res.type('text/xml');
        res.send(twiml);

    } catch (error) {
        console.error('SMS webhook error:', error);
        
        const errorTwiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Message>Error processing your request. Please try again.</Message>
</Response>`;

        res.type('text/xml');
        res.send(errorTwiml);
    }
};

// Send manual SMS
exports.sendManualSMS = async (req, res) => {
    try {
        const { phoneNumber, message } = req.body;

        if (!phoneNumber || !message) {
            return res.status(400).json({
                success: false,
                message: 'Phone number and message are required'
            });
        }

        const result = await smsService.sendSMS(phoneNumber, message);

        if (result.success) {
            res.json({
                success: true,
                message: 'SMS sent successfully',
                sid: result.sid
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Failed to send SMS',
                error: result.error
            });
        }
    } catch (error) {
        console.error('Manual SMS error:', error);
        res.status(500).json({
            success: false,
            message: 'Error sending SMS',
            error: error.message
        });
    }
};