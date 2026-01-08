// checkoutService.js - Calculates the total for a cart
// BUG: Miscalculates totals (doesn't handle discounts correctly)

function calculateTotal(cart) {
    // #region agent log
    fetch('http://127.0.0.1:7248/ingest/c82bdbc7-646f-4e12-a86f-1f6db838ba3e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'checkoutService.js:4',message:'Function entry',data:{cart:JSON.stringify(cart)},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C,D'})}).catch(()=>{});
    // #endregion
    let total = 0;
    
    // Calculate subtotal
    for (let item of cart.items) {
        total += item.price * item.quantity;
    }
    // #region agent log
    fetch('http://127.0.0.1:7248/ingest/c82bdbc7-646f-4e12-a86f-1f6db838ba3e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'checkoutService.js:11',message:'After subtotal calculation',data:{subtotal:total},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C,D'})}).catch(()=>{});
    // #endregion
    
    // Apply discount (BUG: This logic is wrong - it applies discount to already discounted price)
    if (cart.discount) {
        // #region agent log
        fetch('http://127.0.0.1:7248/ingest/c82bdbc7-646f-4e12-a86f-1f6db838ba3e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'checkoutService.js:14',message:'Before first discount',data:{totalBeforeDiscount:total,discount:cart.discount},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,C'})}).catch(()=>{});
        // #endregion
        total = total * (1 - cart.discount);
        // #region agent log
        fetch('http://127.0.0.1:7248/ingest/c82bdbc7-646f-4e12-a86f-1f6db838ba3e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'checkoutService.js:17',message:'After first discount',data:{totalAfterFirstDiscount:total},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,C'})}).catch(()=>{});
        // #endregion
        // BUG: If there's a shipping fee, it should be added AFTER discount, but we're applying discount again
        if (cart.shipping) {
            // #region agent log
            fetch('http://127.0.0.1:7248/ingest/c82bdbc7-646f-4e12-a86f-1f6db838ba3e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'checkoutService.js:20',message:'Before second discount (BUG)',data:{totalBeforeSecondDiscount:total,shipping:cart.shipping},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
            // #endregion
            total = total * (1 - cart.discount); // BUG: Applying discount twice!
            // #region agent log
            fetch('http://127.0.0.1:7248/ingest/c82bdbc7-646f-4e12-a86f-1f6db838ba3e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'checkoutService.js:23',message:'After second discount (BUG)',data:{totalAfterSecondDiscount:total},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
            // #endregion
        }
    }
    
    // Add shipping
    if (cart.shipping) {
        // #region agent log
        fetch('http://127.0.0.1:7248/ingest/c82bdbc7-646f-4e12-a86f-1f6db838ba3e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'checkoutService.js:28',message:'Before adding shipping',data:{totalBeforeShipping:total,shipping:cart.shipping},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
        // #endregion
        total += cart.shipping;
        // #region agent log
        fetch('http://127.0.0.1:7248/ingest/c82bdbc7-646f-4e12-a86f-1f6db838ba3e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'checkoutService.js:31',message:'After adding shipping',data:{totalAfterShipping:total},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
        // #endregion
    }
    
    // BUG: Tax calculation is incorrect - should be applied to subtotal before discount
    if (cart.taxRate) {
        // #region agent log
        fetch('http://127.0.0.1:7248/ingest/c82bdbc7-646f-4e12-a86f-1f6db838ba3e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'checkoutService.js:35',message:'Before applying tax',data:{totalBeforeTax:total,taxRate:cart.taxRate},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B,D'})}).catch(()=>{});
        // #endregion
        total = total * (1 + cart.taxRate);
        // #region agent log
        fetch('http://127.0.0.1:7248/ingest/c82bdbc7-646f-4e12-a86f-1f6db838ba3e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'checkoutService.js:38',message:'After applying tax',data:{totalAfterTax:total},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B,D'})}).catch(()=>{});
        // #endregion
    }
    
    const finalTotal = Math.round(total * 100) / 100; // Round to 2 decimal places
    // #region agent log
    fetch('http://127.0.0.1:7248/ingest/c82bdbc7-646f-4e12-a86f-1f6db838ba3e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'checkoutService.js:42',message:'Function exit',data:{finalTotal:finalTotal},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C,D'})}).catch(()=>{});
    // #endregion
    return finalTotal;
}

module.exports = { calculateTotal };
