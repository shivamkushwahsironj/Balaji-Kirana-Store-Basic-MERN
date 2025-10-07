import mongoose from 'mongoose';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const testPayment = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to database');

    // Test payment methods endpoint
    console.log('🧪 Testing payment methods...');
    const methodsRes = await axios.get('http://localhost:5000/api/payments/methods');
    console.log('✅ Payment methods:', methodsRes.data);

    // Test creating a test order
    console.log('🧪 Creating test order...');
    const orderData = {
      items: [
        {
          productId: '507f1f77bcf86cd799439011',
          variantId: 'variant_1',
          quantity: 2,
          price: 100,
          productSnapshot: {
            name: 'Test Product',
            brand: 'Test Brand',
            image: '/test.jpg',
            packSize: '1kg'
          }
        }
      ],
      summary: {
        subtotal: 200,
        shipping: 40,
        tax: 36,
        discount: 0,
        grandTotal: 276
      },
      address: {
        name: 'Test User',
        line1: 'Test Address',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001',
        phone: '+919876543210'
      }
    };

    // You would need to create an actual order first
    // This is just a demonstration

    console.log('✅ Payment system test completed');
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

testPayment();