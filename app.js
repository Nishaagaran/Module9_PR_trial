// app.js - Main application file demonstrating the order system

const orderService = require('./orderService');

// Example usage
function main() {
    console.log('=== E-commerce Order System Demo ===\n');
    
    // Create a sample cart
    const cart = {
        items: [
            { name: 'Laptop', price: 999.99, quantity: 1 },
            { name: 'Mouse', price: 29.99, quantity: 2 },
            { name: 'Keyboard', price: 79.99, quantity: 1 }
        ],
        discount: 0.1, // 10% discount
        shipping: 15.00,
        taxRate: 0.08 // 8% tax
    };
    
    // Payment information
    const paymentInfo = {
        cardNumber: '4532-1234-5678-9010',
        expiry: '12/25',
        cvv: '123'
    };
    
    try {
        console.log('Placing order...');
        console.log('Cart items:', cart.items);
        console.log('Discount: 10%');
        console.log('Shipping: $15.00');
        console.log('Tax: 8%\n');
        
        const order = orderService.placeOrder(cart, paymentInfo);
        
        console.log('Order placed successfully!');
        console.log('Order ID:', order.orderId);
        console.log('Total:', '$' + order.total);
        console.log('Transaction ID:', order.transactionId);
        console.log('Status:', order.status);
        
        // Track delivery
        console.log('\n--- Delivery Tracking ---');
        const delivery = require('./deliveryService').trackDelivery(order.orderId);
        console.log('Order ID:', delivery.orderId);
        console.log('Status:', delivery.status);
        if (delivery.estimatedDelivery) {
            console.log('Estimated Delivery:', delivery.estimatedDelivery);
        }
        
    } catch (error) {
        console.error('Error:', error.message);
    }
}

// Run the demo
if (require.main === module) {
    main();
}

module.exports = { main };
