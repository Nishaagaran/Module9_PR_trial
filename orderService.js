// orderService.js - Places an order from a cart

const checkoutService = require('./checkoutService');
const paymentService = require('./paymentService');
const deliveryService = require('./deliveryService');

let orderDatabase = [];
let orderCounter = 1000;

function placeOrder(cart, paymentInfo) {
    // Validate cart
    if (!cart || !cart.items || cart.items.length === 0) {
        throw new Error('Cart is empty or invalid');
    }
    
    // Validate payment info
    if (!paymentInfo || !paymentInfo.cardNumber || !paymentInfo.expiry || !paymentInfo.cvv) {
        throw new Error('Payment information is required');
    }
    
    // Calculate total using checkout service
    const total = checkoutService.calculateTotal(cart);
    
    // Process payment
    const paymentResult = paymentService.processPayment(
        paymentInfo.cardNumber,
        paymentInfo.expiry,
        paymentInfo.cvv,
        total
    );
    
    if (!paymentResult.success) {
        throw new Error('Payment failed: ' + paymentResult.status);
    }
    
    // Create order
    const orderId = 'ORD-' + orderCounter++;
    const order = {
        orderId: orderId,
        items: cart.items,
        total: total,
        transactionId: paymentResult.transactionId,
        status: 'confirmed',
        createdAt: new Date().toISOString()
    };
    
    orderDatabase.push(order);
    
    // Initialize delivery tracking
    deliveryService.trackDelivery(orderId);
    
    return {
        orderId: orderId,
        total: total,
        transactionId: paymentResult.transactionId,
        status: 'confirmed'
    };
}

module.exports = { placeOrder };
