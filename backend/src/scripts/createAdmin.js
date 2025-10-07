// backend/src/scripts/createAdmin.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { connectDB } from '../config/database.js';

const createAdminUser = async () => {
  try {
    await connectDB();
    
    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'adminnnn@balaji.com' });
    if (existingAdmin) {
      console.log('✅ Admin user already exists');
      return;
    }

    // Create admin user
    const hashedPassword = await bcrypt.hash('Shivam@9826', 12);
    
    const adminUser = new User({
      name: 'Super Admin',
      email: 'adminnnn@balaji.com',
      phone: '+919876543210',
      phoneVerified: true,
      password: hashedPassword,
      role: 'superadmin',
      isAdmin: true,
      isSuperAdmin: true,
      permissions: [
        'manage_users',
        'manage_products', 
        'manage_orders',
        'manage_payments',
        'view_reports',
        'manage_inventory',
        'manage_coupons',
        'manage_delivery'
      ],
      isActive: true
    });

    await adminUser.save();
    console.log('✅ Super Admin user created successfully!');
    console.log('📧 Email: adminnnn@balaji.com');
    console.log('🔑 Password: Shivam@9826');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
    process.exit(1);
  }
};

createAdminUser();