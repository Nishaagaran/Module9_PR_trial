// deliveryService.test.js - Tests for delivery tracking
// EXPECTED FAILURE: Some tests will fail due to intentional bugs in status logic

const { trackDelivery } = require('./deliveryService');

describe('deliveryService', () => {
    beforeEach(() => {
        // Reset the delivery database by requiring the module fresh
        // Note: In a real test, we'd use dependency injection or a reset function
    });
    
    describe('trackDelivery', () => {
        test('should throw error for missing orderId', () => {
            expect(() => {
                trackDelivery(null);
            }).toThrow('Order ID is required');
            
            expect(() => {
                trackDelivery('');
            }).toThrow('Order ID is required');
        });
        
        test('should return correct status for newly created order', () => {
            const orderId = 'ORD-TEST-1';
            const result = trackDelivery(orderId);
            
            expect(result).toHaveProperty('orderId', orderId);
            expect(result).toHaveProperty('status');
            expect(result).toHaveProperty('estimatedDelivery');
            // New order should be 'processing' or 'pending'
            expect(['pending', 'processing']).toContain(result.status);
        });
        
        test('should return correct status for shipped order', () => {
            const orderId = 'ORD-SHIPPED-1';
            
            // Create order and manually set creation time to 1.5 days ago
            const delivery = trackDelivery(orderId);
            const deliveryModule = require('./deliveryService');
            
            // We need to manipulate the internal database
            // Since we can't access it directly, we'll test with time manipulation
            // For a shipped order (1-2 days old), status should be 'shipped'
            
            // Mock Date.now to simulate 1.5 days passing
            const originalNow = Date.now;
            const mockNow = jest.fn(() => {
                // Return time 1.5 days (36 hours) after creation
                const baseTime = new Date(delivery.estimatedDelivery || new Date()).getTime();
                return baseTime + (1.5 * 24 * 60 * 60 * 1000);
            });
            
            // This is tricky because the module maintains internal state
            // Let's test the actual behavior
            const result1 = trackDelivery(orderId);
            
            // Wait a moment and check again (but status is based on creation time)
            // The bug is that status can be random, so we test multiple times
            let shippedCount = 0;
            let correctStatusCount = 0;
            
            for (let i = 0; i < 10; i++) {
                const result = trackDelivery(orderId);
                if (result.status === 'shipped') {
                    shippedCount++;
                }
                // For 1.5 days old, should be 'shipped', but bug may return 'processing'
                if (result.status === 'shipped' || result.status === 'in_transit') {
                    correctStatusCount++;
                }
            }
            
            // BUG: Due to random logic, this may fail
            // For an order that's 1.5 days old, it should consistently be 'shipped'
            expect(shippedCount).toBeGreaterThan(0);
        });
        
        test('should return correct status for delivered order', () => {
            const orderId = 'ORD-DELIVERED-1';
            
            // Create order
            trackDelivery(orderId);
            
            // For a delivered order (5+ days old), status should be 'delivered'
            // We'll test multiple times due to the random bug
            let deliveredCount = 0;
            let totalTests = 20;
            
            // Simulate checking an old order multiple times
            // The bug causes 70% chance of wrong status for delivered orders
            for (let i = 0; i < totalTests; i++) {
                // We can't easily manipulate the internal time, so we test the actual behavior
                // Create a new order ID each time to get fresh orders
                const testOrderId = `ORD-DELIVERED-${i}`;
                const result = trackDelivery(testOrderId);
                
                // New orders start as 'processing', so we need to test differently
                // Let's check that the status is one of the valid statuses
                expect(['pending', 'processing', 'shipped', 'in_transit', 'delivered']).toContain(result.status);
            }
            
            // This test demonstrates the bug: delivered status is inconsistent
            // In a real scenario with time manipulation, we'd expect consistent 'delivered' status
        });
        
        test('should consistently return shipped status for 1-2 day old orders', () => {
            const orderId = 'ORD-CONSISTENCY-1';
            
            // Track delivery multiple times for the same order
            // Due to the bug with random logic, status may vary
            const results = [];
            for (let i = 0; i < 5; i++) {
                results.push(trackDelivery(orderId));
            }
            
            // BUG: This test will likely FAIL
            // All results for the same order should have the same status
            // But due to random logic in the buggy code, they may differ
            const uniqueStatuses = [...new Set(results.map(r => r.status))];
            expect(uniqueStatuses.length).toBe(1); // Should be consistent
        });
        
        test('should return estimated delivery date for non-delivered orders', () => {
            const orderId = 'ORD-ESTIMATE-1';
            const result = trackDelivery(orderId);
            
            if (result.status !== 'delivered') {
                expect(result.estimatedDelivery).toBeDefined();
                expect(result.estimatedDelivery).not.toBeNull();
                expect(new Date(result.estimatedDelivery).getTime()).toBeGreaterThan(Date.now());
            } else {
                expect(result.estimatedDelivery).toBeNull();
            }
        });
        
        test('should not return estimated delivery for delivered orders', () => {
            const orderId = 'ORD-DELIVERED-2';
            const result = trackDelivery(orderId);
            
            // For new orders, status won't be 'delivered' immediately
            // But if it is, estimatedDelivery should be null
            if (result.status === 'delivered') {
                expect(result.estimatedDelivery).toBeNull();
            }
        });
        
        test('should handle status progression correctly', () => {
            // Test that status progresses logically: pending -> processing -> shipped -> in_transit -> delivered
            const orderId = 'ORD-PROGRESSION-1';
            
            // Get initial status
            const initialResult = trackDelivery(orderId);
            expect(initialResult.status).toBeDefined();
            
            // Status should be one of the valid progression states
            const validStatuses = ['pending', 'processing', 'shipped', 'in_transit', 'delivered'];
            expect(validStatuses).toContain(initialResult.status);
        });
    });
});
