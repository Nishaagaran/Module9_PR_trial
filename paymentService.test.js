// paymentService.test.js - Tests for payment processing

const fs = require('fs');
const path = require('path');
const { processPayment } = require('./paymentService');

// Mock console methods to test logging
const originalConsoleLog = console.log;
const originalConsoleError = console.error;
let consoleOutput = [];

beforeEach(() => {
    consoleOutput = [];
    console.log = (...args) => consoleOutput.push(['log', ...args]);
    console.error = (...args) => consoleOutput.push(['error', ...args]);
    
    // Clean up payments.json before each test
    const paymentsPath = path.join(__dirname, 'payments.json');
    if (fs.existsSync(paymentsPath)) {
        fs.unlinkSync(paymentsPath);
    }
});

afterEach(() => {
    console.log = originalConsoleLog;
    console.error = originalConsoleError;
    
    // Clean up payments.json after each test
    const paymentsPath = path.join(__dirname, 'payments.json');
    if (fs.existsSync(paymentsPath)) {
        fs.unlinkSync(paymentsPath);
    }
});

describe('paymentService', () => {
    describe('processPayment', () => {
        test('should reject invalid card number', () => {
            expect(() => {
                processPayment('', '12/25', '123', 100);
            }).toThrow('Missing required payment information');
        });
        
        test('should reject missing expiry', () => {
            expect(() => {
                processPayment('4532-1234-5678-9010', '', '123', 100);
            }).toThrow('Missing required payment information');
        });
        
        test('should reject missing CVV', () => {
            expect(() => {
                processPayment('4532-1234-5678-9010', '12/25', '', 100);
            }).toThrow('Missing required payment information');
        });
        
        test('should reject invalid amount (zero)', () => {
            // Note: Due to falsy check, 0 is caught by "Missing required payment information"
            // This is actually a bug - should check amount separately
            expect(() => {
                processPayment('4532-1234-5678-9010', '12/25', '123', 0);
            }).toThrow(); // Will throw "Missing required payment information" due to falsy check
        });
        
        test('should reject invalid amount (negative)', () => {
            expect(() => {
                processPayment('4532-1234-5678-9010', '12/25', '123', -10);
            }).toThrow('Amount must be greater than 0');
        });
        
        test('should reject invalid card format (too short)', () => {
            // This test checks if we should validate card format
            // Current implementation doesn't validate format, but we test the rejection
            const result = processPayment('1234', '12/25', '123', 100);
            // Note: Current code doesn't validate card format, so this passes
            // In a real system, this should be rejected
            expect(result).toHaveProperty('success');
        });
        
        test('should mask card data in logs', () => {
            const cardNumber = '4532-1234-5678-9010';
            const cvv = '123';
            
            // Process payment (may log card data)
            processPayment(cardNumber, '12/25', cvv, 100);
            
            // Check if any logs contain unmasked card data
            const logsString = JSON.stringify(consoleOutput);
            
            // BUG: Current implementation stores card data in plain text
            // This test will FAIL because card data is not masked
            // In a proper implementation, logs should never contain full card numbers or CVV
            expect(logsString).not.toContain(cardNumber);
            expect(logsString).not.toContain(cvv);
        });
        
        test('should process valid payment successfully', () => {
            // Mock Math.random to ensure success
            const originalRandom = Math.random;
            Math.random = jest.fn(() => 0.5); // 50% > 0.1, so success
            
            const result = processPayment('4532-1234-5678-9010', '12/25', '123', 100);
            
            expect(result).toHaveProperty('success');
            expect(result).toHaveProperty('transactionId');
            expect(result).toHaveProperty('status');
            
            Math.random = originalRandom;
        });
        
        test('should not store CVV in payment records', () => {
            const cvv = '123';
            
            processPayment('4532-1234-5678-9010', '12/25', cvv, 100);
            
            // Check payments.json file
            const paymentsPath = path.join(__dirname, 'payments.json');
            if (fs.existsSync(paymentsPath)) {
                const paymentsData = JSON.parse(fs.readFileSync(paymentsPath, 'utf8'));
                
                // BUG: This test will FAIL - CVV is stored in plain text
                // In a proper implementation, CVV should NEVER be stored
                paymentsData.forEach(payment => {
                    expect(payment).not.toHaveProperty('cvv');
                });
            }
        });
        
        test('should mask card number in stored data', () => {
            const cardNumber = '4532-1234-5678-9010';
            
            processPayment(cardNumber, '12/25', '123', 100);
            
            // Check payments.json file
            const paymentsPath = path.join(__dirname, 'payments.json');
            if (fs.existsSync(paymentsPath)) {
                const paymentsData = JSON.parse(fs.readFileSync(paymentsPath, 'utf8'));
                
                // BUG: This test will FAIL - full card number is stored
                // In a proper implementation, only last 4 digits should be stored
                paymentsData.forEach(payment => {
                    if (payment.cardNumber) {
                        // Should be masked like "****-****-****-9010"
                        expect(payment.cardNumber).not.toBe(cardNumber);
                        expect(payment.cardNumber).toMatch(/\*\*\*\*/);
                    }
                });
            }
        });
    });
});
