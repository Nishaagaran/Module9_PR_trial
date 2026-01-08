// checkoutService.js - Calculates the total for a cart
// BUG: Miscalculates totals (doesn't handle discounts correctly)

function calculateTotal(cart) {
    let total = 0;
    
    // Calculate subtotal
    for (let item of cart.items) {
        total += item.price * item.quantity;
    }
    
    // Apply discount (BUG: This logic is wrong - it applies discount to already discounted price)
    if (cart.discount) {
        total = total * (1 - cart.discount);
        // BUG: If there's a shipping fee, it should be added AFTER discount, but we're applying discount again
        if (cart.shipping) {
            total = total * (1 - cart.discount); // BUG: Applying discount twice!
        }
    }
    
    // Add shipping
    if (cart.shipping) {
        total += cart.shipping;
    }
    
    // BUG: Tax calculation is incorrect - should be applied to subtotal before discount
    if (cart.taxRate) {
        total = total * (1 + cart.taxRate);
    }
    
    return Math.round(total * 100) / 100; // Round to 2 decimal places
}

module.exports = { calculateTotal };
