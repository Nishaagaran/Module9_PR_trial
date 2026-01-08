// orderService.test.js - Tests for order placement

const { placeOrder } = require('./orderService');
const paymentService = require('./paymentService');
const fs = require('fs');
const path = require('path');

// Mock payment service to ensure consistent test results
jest.mock('./paymentService', () => {
    const originalModule = jest.requireActual('./paymentService');
    return {
        ...originalModule,
        processPayment: jest.fn((cardNumber, expiry, cvv, amount) => {
            // Always return success for testing
            return {
                success: true,
                transactionId: 'TXN-TEST-' + Date.now(),
                status: 'completed'
            };
        })
    };
});

beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Clean up payments.json
    const paymentsPath = path.join(__dirname, 'payments.json');
    if (fs.existsSync(paymentsPath)) {
        fs.unlinkSync(paymentsPath);
    }
});

afterEach(() => {
    // Clean up payments.json
    const paymentsPath = path.join(__dirname, 'payments.json');
    if (fs.existsSync(paymentsPath)) {
        fs.unlinkSync(paymentsPath);
    }
});

describe('orderService', () => {
    describe('placeOrder', () => {
        test('should create valid order with correct structure', () => {
            const cart = {
                items: [
                    { name: 'Product 1', price: 100, quantity: 2 },
                    { name: 'Product 2', price: 50, quantity: 1 }
                ],
                discount: 0.1,
                shipping: 10,
                taxRate: 0.08
            };
            
            const paymentInfo = {
                cardNumber: '4532-1234-5678-9010',
                expiry: '12/25',
                cvv: '123'
            };
            
            const order = placeOrder(cart, paymentInfo);
            
            // Verify order structure
            expect(order).toHaveProperty('orderId');
            expect(order).toHaveProperty('total');
            expect(order).toHaveProperty('transactionId');
            expect(order).toHaveProperty('status');
            
            // Verify order ID format
            expect(order.orderId).toMatch(/^ORD-\d+$/);
            
            // Verify status
            expect(order.status).toBe('confirmed');
            
            // Verify transaction ID
            expect(order.transactionId).toMatch(/^TXN-/);
            
            // Verify total is a number
            expect(typeof order.total).toBe('number');
            expect(order.total).toBeGreaterThan(0);
        });
        
        test('should throw error for empty cart', () => {
            const cart = {
                items: []
            };
            
            const paymentInfo = {
                cardNumber: '4532-1234-5678-9010',
                expiry: '12/25',
                cvv: '123'
            };
            
            expect(() => {
                placeOrder(cart, paymentInfo);
            }).toThrow('Cart is empty or invalid');
        });
        
        test('should throw error for null cart', () => {
            const paymentInfo = {
                cardNumber: '4532-1234-5678-9010',
                expiry: '12/25',
                cvv: '123'
            };
            
            expect(() => {
                placeOrder(null, paymentInfo);
            }).toThrow('Cart is empty or invalid');
        });
        
        test('should throw error for cart without items', () => {
            const cart = {};
            
            const paymentInfo = {
                cardNumber: '4532-1234-5678-9010',
                expiry: '12/25',
                cvv: '123'
            };
            
            expect(() => {
                placeOrder(cart, paymentInfo);
            }).toThrow('Cart is empty or invalid');
        });
        
        test('should throw error for missing payment info', () => {
            const cart = {
                items: [
                    { name: 'Product', price: 100, quantity: 1 }
                ]
            };
            
            expect(() => {
                placeOrder(cart, null);
            }).toThrow('Payment information is required');
        });
        
        test('should throw error for missing card number', () => {
            const cart = {
                items: [
                    { name: 'Product', price: 100, quantity: 1 }
                ]
            };
            
            const paymentInfo = {
                expiry: '12/25',
                cvv: '123'
            };
            
            expect(() => {
                placeOrder(cart, paymentInfo);
            }).toThrow('Payment information is required');
        });
        
        test('should throw error for missing expiry', () => {
            const cart = {
                items: [
                    { name: 'Product', price: 100, quantity: 1 }
                ]
            };
            
            const paymentInfo = {
                cardNumber: '4532-1234-5678-9010',
                cvv: '123'
            };
            
            expect(() => {
                placeOrder(cart, paymentInfo);
            }).toThrow('Payment information is required');
        });
        
        test('should throw error for missing CVV', () => {
            const cart = {
                items: [
                    { name: 'Product', price: 100, quantity: 1 }
                ]
            };
            
            const paymentInfo = {
                cardNumber: '4532-1234-5678-9010',
                expiry: '12/25'
            };
            
            expect(() => {
                placeOrder(cart, paymentInfo);
            }).toThrow('Payment information is required');
        });
        
        test('should call payment service with correct parameters', () => {
            const cart = {
                items: [
                    { name: 'Product', price: 100, quantity: 1 }
                ],
                discount: 0.1,
                taxRate: 0.08
            };
            
            const paymentInfo = {
                cardNumber: '4532-1234-5678-9010',
                expiry: '12/25',
                cvv: '123'
            };
            
            placeOrder(cart, paymentInfo);
            
            // Verify payment service was called
            expect(paymentService.processPayment).toHaveBeenCalledTimes(1);
            expect(paymentService.processPayment).toHaveBeenCalledWith(
                '4532-1234-5678-9010',
                '12/25',
                '123',
                expect.any(Number) // Total amount
            );
        });
        
        test('should generate unique order IDs', () => {
            const cart = {
                items: [
                    { name: 'Product', price: 100, quantity: 1 }
                ]
            };
            
            const paymentInfo = {
                cardNumber: '4532-1234-5678-9010',
                expiry: '12/25',
                cvv: '123'
            };
            
            const order1 = placeOrder(cart, paymentInfo);
            const order2 = placeOrder(cart, paymentInfo);
            
            expect(order1.orderId).not.toBe(order2.orderId);
        });
        
        test('should handle payment failure', () => {
            // Override mock to return failure
            paymentService.processPayment.mockReturnValueOnce({
                success: false,
                status: 'failed',
                error: 'Insufficient funds'
            });
            
            const cart = {
                items: [
                    { name: 'Product', price: 100, quantity: 1 }
                ]
            };
            
            const paymentInfo = {
                cardNumber: '4532-1234-5678-9010',
                expiry: '12/25',
                cvv: '123'
            };
            
            expect(() => {
                placeOrder(cart, paymentInfo);
            }).toThrow('Payment failed: failed');
        });
    });
});
