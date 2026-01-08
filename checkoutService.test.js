// checkoutService.test.js - Tests for checkout calculation
// EXPECTED FAILURE: Tests will fail due to intentional bugs in calculation logic

const { calculateTotal } = require('./checkoutService');

describe('checkoutService', () => {
    describe('calculateTotal', () => {
        test('should calculate correct total with tax and discount', () => {
            const cart = {
                items: [
                    { name: 'Item 1', price: 100, quantity: 2 },
                    { name: 'Item 2', price: 50, quantity: 1 }
                ],
                discount: 0.1, // 10% discount
                shipping: 10,
                taxRate: 0.08 // 8% tax
            };
            
            // Expected calculation:
            // Subtotal: (100 * 2) + (50 * 1) = 250
            // After 10% discount: 250 * 0.9 = 225
            // Add shipping: 225 + 10 = 235
            // Add 8% tax: 235 * 1.08 = 253.8
            const expectedTotal = 253.8;
            
            const result = calculateTotal(cart);
            
            // This test will FAIL due to the buggy calculation logic
            expect(result).toBe(expectedTotal);
        });
        
        test('should calculate correct total with discount only', () => {
            const cart = {
                items: [
                    { name: 'Item 1', price: 100, quantity: 1 }
                ],
                discount: 0.2 // 20% discount
            };
            
            // Expected: 100 * 0.8 = 80
            const expectedTotal = 80;
            
            const result = calculateTotal(cart);
            
            expect(result).toBe(expectedTotal);
        });
        
        test('should calculate correct total with tax only', () => {
            const cart = {
                items: [
                    { name: 'Item 1', price: 100, quantity: 1 }
                ],
                taxRate: 0.1 // 10% tax
            };
            
            // Expected: 100 * 1.1 = 110
            const expectedTotal = 110;
            
            const result = calculateTotal(cart);
            
            // This may fail if tax is applied incorrectly
            expect(result).toBe(expectedTotal);
        });
        
        test('should calculate correct total with shipping and discount', () => {
            const cart = {
                items: [
                    { name: 'Item 1', price: 100, quantity: 1 }
                ],
                discount: 0.1, // 10% discount
                shipping: 15
            };
            
            // Expected: (100 * 0.9) + 15 = 90 + 15 = 105
            // BUG: Current code applies discount twice when shipping exists
            const expectedTotal = 105;
            
            const result = calculateTotal(cart);
            
            // This will FAIL - discount is applied twice
            expect(result).toBe(expectedTotal);
        });
        
        test('should handle cart without discount or tax', () => {
            const cart = {
                items: [
                    { name: 'Item 1', price: 50, quantity: 2 }
                ]
            };
            
            const expectedTotal = 100;
            const result = calculateTotal(cart);
            
            expect(result).toBe(expectedTotal);
        });
        
        test('should round to 2 decimal places', () => {
            const cart = {
                items: [
                    { name: 'Item 1', price: 33.33, quantity: 1 }
                ],
                taxRate: 0.1
            };
            
            const result = calculateTotal(cart);
            const decimalPlaces = (result.toString().split('.')[1] || '').length;
            
            expect(decimalPlaces).toBeLessThanOrEqual(2);
        });
    });
});
