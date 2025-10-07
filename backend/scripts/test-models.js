import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from '../src/models/Product.js';
import User from '../src/models/User.js';
import Cart from '../src/models/Cart.js';
import Order from '../src/models/Order.js';
import Review from '../src/models/Review.js';
import Coupon from '../src/models/Coupon.js';

dotenv.config();

async function testModels() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Test each model
    console.log('\n🧪 Testing Models...');
    
    // Test Product model
    const productCount = await Product.countDocuments();
    console.log(`✅ Products: ${productCount}`);
    
    // Test User model
    const userCount = await User.countDocuments();
    console.log(`✅ Users: ${userCount}`);
    
    // Test Cart model
    const cartCount = await Cart.countDocuments();
    console.log(`✅ Carts: ${cartCount}`);
    
    // Test Order model
    const orderCount = await Order.countDocuments();
    console.log(`✅ Orders: ${orderCount}`);
    
    // Test Review model
    const reviewCount = await Review.countDocuments();
    console.log(`✅ Reviews: ${reviewCount}`);
    
    // Test Coupon model
    const couponCount = await Coupon.countDocuments();
    console.log(`✅ Coupons: ${couponCount}`);
    
    console.log('\n✅ All models are working correctly!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error testing models:', error);
    process.exit(1);
  }
}

testModels();