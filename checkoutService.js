// checkoutService.js - Calculates the total for a cart
// BUG: Miscalculates totals (doesn't handle discounts correctly)

const fs = require('fs');
const path = require('path');

function calculateTotal(cart) {
    // #region agent log
    try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'checkoutService.js:7',message:'calculateTotal entry',data:{itemsCount:cart?.items?.length,discount:cart?.discount,shipping:cart?.shipping,taxRate:cart?.taxRate},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H1,H2,H3'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
    // #endregion
    let total = 0;
    
    // Calculate subtotal
    for (let item of cart.items) {
        total += item.price * item.quantity;
    }
    // #region agent log
    try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'checkoutService.js:15',message:'after subtotal calculation',data:{subtotal:total},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H1,H2,H3'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
    // #endregion
    
    // Apply discount (BUG: This logic is wrong - it applies discount to already discounted price)
    if (cart.discount) {
        // #region agent log
        try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'checkoutService.js:20',message:'before first discount',data:{total:total,discount:cart.discount},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H1,H3'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
        // #endregion
        total = total * (1 - cart.discount);
        // #region agent log
        try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'checkoutService.js:23',message:'after first discount',data:{total:total,hasShipping:!!cart.shipping},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H1'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
        // #endregion
        // BUG: If there's a shipping fee, it should be added AFTER discount, but we're applying discount again
        if (cart.shipping) {
            // #region agent log
            try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'checkoutService.js:26',message:'applying discount second time',data:{totalBefore:total,discount:cart.discount},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H1'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
            // #endregion
            total = total * (1 - cart.discount); // BUG: Applying discount twice!
            // #region agent log
            try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'checkoutService.js:29',message:'after second discount',data:{total:total},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H1'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
            // #endregion
        }
    }
    
    // Add shipping
    if (cart.shipping) {
        // #region agent log
        try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'checkoutService.js:35',message:'before adding shipping',data:{total:total,shipping:cart.shipping},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H3'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
        // #endregion
        total += cart.shipping;
        // #region agent log
        try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'checkoutService.js:37',message:'after adding shipping',data:{total:total},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H3'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
        // #endregion
    }
    
    // BUG: Tax calculation is incorrect - should be applied to subtotal before discount
    if (cart.taxRate) {
        // #region agent log
        try{const logPath=path.join(__dirname,'.cursor','debug.log');const originalSubtotal=cart.items.reduce((sum,item)=>sum+item.price*item.quantity,0);const log={location:'checkoutService.js:42',message:'before applying tax',data:{total:total,taxRate:cart.taxRate,originalSubtotal:originalSubtotal},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H2'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
        // #endregion
        total = total * (1 + cart.taxRate);
        // #region agent log
        try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'checkoutService.js:44',message:'after applying tax',data:{total:total},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H2'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
        // #endregion
    }
    
    const finalTotal = Math.round(total * 100) / 100; // Round to 2 decimal places
    // #region agent log
    try{const logPath=path.join(__dirname,'.cursor','debug.log');const log={location:'checkoutService.js:48',message:'calculateTotal exit',data:{finalTotal:finalTotal},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H1,H2,H3'};fs.appendFileSync(logPath,JSON.stringify(log)+'\n');}catch(e){}
    // #endregion
    return finalTotal;
}

module.exports = { calculateTotal };
