// deliveryService.js - Tracks delivery status for an order
// BUG: Sometimes returns wrong status

const fs = require('fs');
const path = require('path');

let deliveryDatabase = {};

function trackDelivery(orderId) {
    // #region agent log
    try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'deliveryService.js:8',message:'trackDelivery entry',data:{orderId:orderId,orderExists:!!deliveryDatabase[orderId]},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H7,H8,H9'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
    // #endregion
    if (!orderId) {
        throw new Error('Order ID is required');
    }
    
    // Initialize delivery if it doesn't exist
    if (!deliveryDatabase[orderId]) {
        // #region agent log
        try{const logPath=path.join(__dirname,'.cursor','debug.log');const createdAt=new Date().toISOString();const log={location:'deliveryService.js:16',message:'creating new delivery',data:{orderId:orderId,createdAt:createdAt},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H8'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
        // #endregion
        deliveryDatabase[orderId] = {
            orderId: orderId,
            status: 'pending',
            createdAt: new Date().toISOString()
        };
    }
    
    const delivery = deliveryDatabase[orderId];
    const age = Date.now() - new Date(delivery.createdAt).getTime();
    const daysSinceCreation = age / (1000 * 60 * 60 * 24);
    // #region agent log
    try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'deliveryService.js:28',message:'calculated age',data:{daysSinceCreation:daysSinceCreation,currentStatus:delivery.status},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H7,H8,H9'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
    // #endregion
    
    // BUG: Status logic is incorrect - sometimes returns wrong status
    // The conditions overlap and can return incorrect statuses
    const oldStatus = delivery.status;
    let randomValue = Math.random();
    // #region agent log
    try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'deliveryService.js:34',message:'before status calculation',data:{daysSinceCreation:daysSinceCreation,oldStatus:oldStatus,randomValue:randomValue},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H7'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
    // #endregion
    if (daysSinceCreation < 0.5) {
        delivery.status = 'processing';
        // #region agent log
        try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'deliveryService.js:38',message:'branch executed',data:{branch:'daysSinceCreation < 0.5',newStatus:delivery.status},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H9'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
        // #endregion
    } else if (daysSinceCreation < 1) {
        // BUG: This condition can be true even if status should be 'shipped'
        delivery.status = 'processing'; // Should be 'shipped' sometimes
        // #region agent log
        try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'deliveryService.js:42',message:'branch executed',data:{branch:'daysSinceCreation < 1',newStatus:delivery.status},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H9'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
        // #endregion
    } else if (daysSinceCreation < 2) {
        delivery.status = 'shipped';
        // #region agent log
        try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'deliveryService.js:46',message:'branch executed',data:{branch:'daysSinceCreation < 2',newStatus:delivery.status},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H7'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
        // #endregion
    } else if (daysSinceCreation < 3) {
        // BUG: Sometimes returns 'shipped' when it should be 'in_transit'
        const randomChoice = randomValue > 0.5 ? 'shipped' : 'in_transit';
        // #region agent log
        try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'deliveryService.js:51',message:'random status selection',data:{branch:'daysSinceCreation < 3',randomValue:randomValue,randomChoice:randomChoice},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H7'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
        // #endregion
        delivery.status = randomChoice; // Random bug
        // #region agent log
        try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'deliveryService.js:54',message:'after random status',data:{newStatus:delivery.status},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H7'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
        // #endregion
    } else if (daysSinceCreation < 5) {
        delivery.status = 'in_transit';
        // #region agent log
        try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'deliveryService.js:59',message:'branch executed',data:{branch:'daysSinceCreation < 5',newStatus:delivery.status},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H7'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
        // #endregion
    } else {
        // BUG: Can return 'in_transit' when it should be 'delivered'
        const shouldBeDelivered = randomValue > 0.3;
        // #region agent log
        try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'deliveryService.js:64',message:'delivered branch logic',data:{branch:'daysSinceCreation >= 5',randomValue:randomValue,shouldBeDelivered:shouldBeDelivered,daysSinceCreation:daysSinceCreation},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H7'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
        // #endregion
        if (shouldBeDelivered) { // 70% chance of wrong status
            delivery.status = 'in_transit'; // Should be 'delivered'
            // #region agent log
            try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'deliveryService.js:67',message:'wrong status assigned',data:{newStatus:delivery.status,expectedStatus:'delivered'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H7'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
            // #endregion
        } else {
            delivery.status = 'delivered';
            // #region agent log
            try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'deliveryService.js:71',message:'correct status assigned',data:{newStatus:delivery.status},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H7'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
            // #endregion
        }
    }
    // #region agent log
    try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'deliveryService.js:77',message:'trackDelivery exit',data:{orderId:orderId,status:delivery.status,daysSinceCreation:daysSinceCreation},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H7,H8,H9'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
    // #endregion
    
    return {
        orderId: delivery.orderId,
        status: delivery.status,
        estimatedDelivery: delivery.status === 'delivered' 
            ? null 
            : new Date(Date.now() + (5 - daysSinceCreation) * 24 * 60 * 60 * 1000).toISOString()
    };
}

module.exports = { trackDelivery };
