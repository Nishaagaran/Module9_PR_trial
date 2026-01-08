// paymentService.js - Processes payment for an order
// BUG: Stores card data in plain text (security vulnerability)

const fs = require('fs');
const path = require('path');

// In-memory storage (BUG: This should never store card data, especially in plain text)
let paymentStorage = [];

function processPayment(cardNumber, expiry, cvv, amount) {
    // Validate inputs
    if (!cardNumber || !expiry || !cvv || !amount) {
        throw new Error('Missing required payment information');
    }
    
    if (amount <= 0) {
        throw new Error('Amount must be greater than 0');
    }
    
    // BUG: Storing sensitive card data in plain text
    const paymentRecord = {
        cardNumber: cardNumber, // BUG: Should never store full card number
        expiry: expiry, // BUG: Should never store expiry in plain text
        cvv: cvv, // BUG: Should NEVER store CVV - this is a major security issue
        amount: amount,
        timestamp: new Date().toISOString(),
        status: 'pending'
    };
    
    // Simulate payment processing
    const paymentSuccess = Math.random() > 0.1; // 90% success rate
    
    if (paymentSuccess) {
        paymentRecord.status = 'completed';
        paymentRecord.transactionId = 'TXN-' + Date.now();
    } else {
        paymentRecord.status = 'failed';
        paymentRecord.error = 'Payment processing failed';
    }
    
    // BUG: Storing payment data in plain text file (should be encrypted)
    const storagePath = path.join(__dirname, 'payments.json');
    paymentStorage.push(paymentRecord);
    
    try {
        fs.writeFileSync(storagePath, JSON.stringify(paymentStorage, null, 2));
    } catch (error) {
        console.error('Error storing payment:', error);
    }
    
    return {
        success: paymentSuccess,
        transactionId: paymentRecord.transactionId,
        status: paymentRecord.status
    };
}

module.exports = { processPayment };
