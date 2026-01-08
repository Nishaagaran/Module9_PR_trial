# E-commerce Order System

A simple JavaScript/Node.js application demonstrating an order processing system with multiple service modules.

## Modules

- **orderService.js** - Main service that places orders by coordinating other services
- **checkoutService.js** - Calculates cart totals (with intentional calculation bugs)
- **paymentService.js** - Processes payments (with intentional security bugs)
- **deliveryService.js** - Tracks delivery status (with intentional status bugs)

## Features

- Place orders from a shopping cart
- Calculate totals with discounts, shipping, and tax
- Process payments
- Track delivery status

## Known Issues (Intentional Bugs)

1. **Checkout Service**: Miscalculates totals - applies discounts incorrectly and has issues with tax calculation
2. **Payment Service**: Stores card data in plain text - major security vulnerability
3. **Delivery Service**: Sometimes returns incorrect delivery status

## Usage

```bash
npm start
```

Or:

```bash
node app.js
```

## Example

```javascript
const orderService = require('./orderService');

const cart = {
    items: [
        { name: 'Product', price: 100, quantity: 2 }
    ],
    discount: 0.1,
    shipping: 10,
    taxRate: 0.08
};

const paymentInfo = {
    cardNumber: '1234-5678-9012-3456',
    expiry: '12/25',
    cvv: '123'
};

const order = orderService.placeOrder(cart, paymentInfo);
```
