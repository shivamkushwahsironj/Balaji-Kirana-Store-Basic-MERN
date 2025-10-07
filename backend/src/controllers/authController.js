// backend/controllers/authController.js - DEBUG VERSION
import User from '../models/User.js';
import { generateToken } from '../middleware/auth.js';
import twilio from 'twilio';

const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID?.trim(),
  process.env.TWILIO_AUTH_TOKEN?.trim()
);

export const sendOTP = async (req, res) => {
  try {
    let { phone } = req.body;

    console.log('📱 Received phone:', phone);

    // Clean phone number
    phone = phone.replace(/\s+/g, '').replace(/[^\d+]/g, '');
    
    // Validate international phone number format
    const phoneRegex = /^\+\d{10,15}$/;
    if (!phone || !phoneRegex.test(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid international phone number with country code'
      });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    console.log(`📱 Generating OTP for ${phone}: ${otp}`);

    // Find or create user
    let user = await User.findOne({ phone });
    
    if (!user) {
      user = new User({ 
        phone, 
        name: `Customer-${phone.slice(-4)}`
      });
      console.log('✅ New user created');
    } else {
      console.log('✅ Existing user found');
    }

    // Save OTP
    user.otp = otp;
    user.otpExpiry = expiresAt;
    
    await user.save();
    console.log('✅ OTP saved to database');

    // ✅ REAL TWILIO SMS SEND
    try {
      const message = await twilioClient.messages.create({
        body: `Your Kirana Store OTP is: ${otp}. Valid for 10 minutes.`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: phone
      });

      console.log(`✅ SMS sent via Twilio to ${phone}:`, message.sid);
      
      res.json({
        success: true,
        message: 'OTP sent successfully to your phone'
      });

    } catch (twilioError) {
      console.error('❌ Twilio SMS error:', twilioError);
      
      // Development mode mein OTP dikhao for testing
      res.json({
        success: true,
        message: 'OTP sent (Check console for OTP)',
        otp: otp // Development ke liye
      });
    }

  } catch (error) {
    console.error('❌ Send OTP error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to send OTP'
    });
  }
};

export const verifyOTP = async (req, res) => {
  try {
    let { phone, otp } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Phone and OTP are required'
      });
    }

    // Clean phone number
    phone = phone.replace(/\s+/g, '').replace(/[^\d+]/g, '');

    console.log(`🔐 Verifying OTP for ${phone}: ${otp}`);

    // ✅ DEBUG: Check what's in database
    const userBefore = await User.findOne({ phone });
    console.log('🔍 User in database:', {
      phone: userBefore?.phone,
      otp: userBefore?.otp,
      otpExpiry: userBefore?.otpExpiry,
      currentTime: new Date()
    });

    const user = await User.findOne({ 
      phone, 
      otp: otp,
      otpExpiry: { $gt: new Date() }
    });

    console.log('🔍 Query result:', user ? 'USER FOUND' : 'USER NOT FOUND');

    if (!user) {
      // ✅ DEBUG: Find out why verification failed
      const userWithWrongOTP = await User.findOne({ phone });
      const userExpired = await User.findOne({ 
        phone, 
        otpExpiry: { $lte: new Date() }
      });
      
      console.log('❌ OTP Verification Failed - Debug Info:', {
        userExists: !!userWithWrongOTP,
        hasOTP: userWithWrongOTP?.otp ? 'YES' : 'NO',
        storedOTP: userWithWrongOTP?.otp,
        enteredOTP: otp,
        otpMatch: userWithWrongOTP?.otp === otp ? 'YES' : 'NO',
        otpExpired: !!userExpired,
        currentTime: new Date(),
        expiryTime: userWithWrongOTP?.otpExpiry
      });

      return res.status(401).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
    }

    console.log('✅ OTP verified successfully');

    // Clear OTP after successful verification
    user.otp = undefined;
    user.otpExpiry = undefined;
    user.phoneVerified = true;
    user.lastLogin = new Date();
    
    await user.save();

    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        _id: user._id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        phoneVerified: user.phoneVerified
      }
    });

  } catch (error) {
    console.error('❌ Verify OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify OTP'
    });
  }
};  