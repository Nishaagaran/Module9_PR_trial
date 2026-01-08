// deliveryService.js - Tracks delivery status for an order
// BUG: Sometimes returns wrong status

let deliveryDatabase = {};

function trackDelivery(orderId) {
    if (!orderId) {
        throw new Error('Order ID is required');
    }
    
    // Initialize delivery if it doesn't exist
    if (!deliveryDatabase[orderId]) {
        deliveryDatabase[orderId] = {
            orderId: orderId,
            status: 'pending',
            createdAt: new Date().toISOString()
        };
    }
    
    const delivery = deliveryDatabase[orderId];
    const age = Date.now() - new Date(delivery.createdAt).getTime();
    const daysSinceCreation = age / (1000 * 60 * 60 * 24);
    
    // BUG: Status logic is incorrect - sometimes returns wrong status
    // The conditions overlap and can return incorrect statuses
    if (daysSinceCreation < 0.5) {
        delivery.status = 'processing';
    } else if (daysSinceCreation < 1) {
        // BUG: This condition can be true even if status should be 'shipped'
        delivery.status = 'processing'; // Should be 'shipped' sometimes
    } else if (daysSinceCreation < 2) {
        delivery.status = 'shipped';
    } else if (daysSinceCreation < 3) {
        // BUG: Sometimes returns 'shipped' when it should be 'in_transit'
        delivery.status = Math.random() > 0.5 ? 'shipped' : 'in_transit'; // Random bug
    } else if (daysSinceCreation < 5) {
        delivery.status = 'in_transit';
    } else {
        // BUG: Can return 'in_transit' when it should be 'delivered'
        if (Math.random() > 0.3) { // 70% chance of wrong status
            delivery.status = 'in_transit'; // Should be 'delivered'
        } else {
            delivery.status = 'delivered';
        }
    }
    
    return {
        orderId: delivery.orderId,
        status: delivery.status,
        estimatedDelivery: delivery.status === 'delivered' 
            ? null 
            : new Date(Date.now() + (5 - daysSinceCreation) * 24 * 60 * 60 * 1000).toISOString()
    };
}

module.exports = { trackDelivery };
