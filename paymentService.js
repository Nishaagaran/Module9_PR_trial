// paymentService.js - Processes payment for an order
// BUG: Stores card data in plain text (security vulnerability)

const fs = require('fs');
const path = require('path');

// In-memory storage (BUG: This should never store card data, especially in plain text)
let paymentStorage = [];

function processPayment(cardNumber, expiry, cvv, amount) {
    // #region agent log
    try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'paymentService.js:10',message:'processPayment entry',data:{cardNumberLength:cardNumber?.length,hasCvv:!!cvv,amount:amount},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H4,H5,H6'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
    // #endregion
    // Validate inputs
    if (!cardNumber || !expiry || !cvv || !amount) {
        throw new Error('Missing required payment information');
    }
    
    if (amount <= 0) {
        throw new Error('Amount must be greater than 0');
    }
    
    // BUG: Storing sensitive card data in plain text
    // #region agent log
    try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'paymentService.js:23',message:'creating paymentRecord',data:{willStoreCardNumber:true,willStoreCvv:true},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H4,H5'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
    // #endregion
    const paymentRecord = {
        cardNumber: cardNumber, // BUG: Should never store full card number
        expiry: expiry, // BUG: Should never store expiry in plain text
        cvv: cvv, // BUG: Should NEVER store CVV - this is a major security issue
        amount: amount,
        timestamp: new Date().toISOString(),
        status: 'pending'
    };
    // #region agent log
    try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'paymentService.js:34',message:'paymentRecord created',data:{hasCardNumber:!!paymentRecord.cardNumber,hasCvv:!!paymentRecord.cvv,cardNumberFirst4:paymentRecord.cardNumber?.substring(0,4),cvvPresent:!!paymentRecord.cvv,cvvLength:paymentRecord.cvv?.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H4,H5'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
    // #endregion
    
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
    // #region agent log
    try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'paymentService.js:50',message:'before storing to file',data:{recordCardNumberFirst8:paymentRecord.cardNumber?.substring(0,8),recordHasCvv:!!paymentRecord.cvv},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H6'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
    // #endregion
    paymentStorage.push(paymentRecord);
    
    try {
        const fileContent = JSON.stringify(paymentStorage, null, 2);
        // #region agent log
        try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'paymentService.js:56',message:'file content before write',data:{fileHasCvv:fileContent.includes('"cvv"'),fileHasFullCard:fileContent.includes(cardNumber)},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H4,H5,H6'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
        // #endregion
        fs.writeFileSync(storagePath, fileContent);
        // #region agent log
        try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'paymentService.js:58',message:'file written',data:{storagePath:storagePath},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H6'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
        // #endregion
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
