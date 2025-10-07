import User from '../models/User.js';
import mongoose from 'mongoose';

export const addAddress = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    console.log('🚀 ADD ADDRESS API CALLED');
    console.log('User:', req.user._id);
    console.log('Body:', JSON.stringify(req.body, null, 2));

    const { name, line1, line2, city, state, pincode, phone, type, isDefault } = req.body;

    // Basic validation
    if (!name || !line1 || !city || !state || !pincode) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'Please provide: name, address line 1, city, state, and pincode'
      });
    }

    // Find user
    const user = await User.findById(req.user._id).session(session);
    if (!user) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    console.log('📝 User found:', user._id);

    // Create new address
    const newAddress = {
      name: name.trim(),
      line1: line1.trim(),
      line2: (line2 || '').trim(),
      city: city.trim(),
      state: state.trim(),
      pincode: pincode.trim(),
      phone: (phone || user.phone || '').trim(),
      type: type || 'home',
      isDefault: Boolean(isDefault)
    };

    console.log('📍 New address object:', newAddress);

    // If setting as default, update other addresses
    if (newAddress.isDefault) {
      user.addresses.forEach(addr => {
        addr.isDefault = false;
      });
    }

    // Add to addresses array
    user.addresses.push(newAddress);
    
    console.log('💾 Saving user...');
    await user.save({ session });
    await session.commitTransaction();

    console.log('✅ Address added successfully. Total addresses:', user.addresses.length);

    res.json({
      success: true,
      message: 'Address added successfully',
      addresses: user.addresses
    });

  } catch (error) {
    await session.abortTransaction();
    console.error('💥 ADD ADDRESS ERROR:', error);
    console.error('Error stack:', error.stack);
    
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  } finally {
    session.endSession();
  }
};


export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-otp -__v');
    res.json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile'
    });
  }
};


export const updateProfile = async (req, res) => {
  try {
    const { name, email, dateOfBirth, gender } = req.body;
    
    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (dateOfBirth) updateData.dateOfBirth = new Date(dateOfBirth);
    if (gender) updateData.gender = gender;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    ).select('-otp -__v -wallet.transactions');

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user
    });
  } catch (error) {
    console.error('Update profile error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Email already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to update profile'
    });
  }
};

export const updatePreferences = async (req, res) => {
  try {
    const { notifications, communication, preferredPayment, defaultAddress } = req.body;
    
    const updateData = { preferences: {} };
    
    if (notifications) updateData.preferences.notifications = notifications;
    if (communication) updateData.preferences.communication = communication;
    if (preferredPayment) updateData.preferences.preferredPayment = preferredPayment;
    if (defaultAddress) updateData.preferences.defaultAddress = defaultAddress;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-otp -__v -wallet.transactions');

    res.json({
      success: true,
      message: 'Preferences updated successfully',
      user
    });
  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update preferences'
    });
  }
};

export const updateAddress = async (req, res) => {
  try {
    const { addressId } = req.params;
    const updateData = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const addressIndex = user.addresses.findIndex(addr => addr._id.toString() === addressId);
    if (addressIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }

    // If setting as default, remove default from other addresses
    if (updateData.isDefault) {
      user.addresses.forEach(addr => {
        addr.isDefault = false;
      });
    }

    // Update the address
    user.addresses[addressIndex] = {
      ...user.addresses[addressIndex].toObject(),
      ...updateData
    };

    await user.save();

    res.json({
      success: true,
      message: 'Address updated successfully',
      addresses: user.addresses
    });

  } catch (error) {
    console.error('❌ Update address error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update address',
      error: error.message
    });
  }
};


export const deleteAddress = async (req, res) => {
  try {
    const { addressId } = req.params;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const initialLength = user.addresses.length;
    user.addresses = user.addresses.filter(addr => addr._id.toString() !== addressId);

    if (user.addresses.length === initialLength) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }

    await user.save();

    res.json({
      success: true,
      message: 'Address deleted successfully',
      addresses: user.addresses
    });

  } catch (error) {
    console.error('❌ Delete address error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete address',
      error: error.message
    });
  }
};


// export const getWallet = async (req, res) => {
//   try {
//     const user = await User.findById(req.user._id)
//       .select('wallet loyalty');

//     res.json({
//       success: true,
//       wallet: {
//         balance: user.wallet.balance,
//         transactions: user.wallet.transactions.slice(-10) // Last 10 transactions
//       },
//       loyalty: user.loyalty
//     });
//   } catch (error) {
//     console.error('Get wallet error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch wallet information'
//     });
//   }
// };

// export const getWalletTransactions = async (req, res) => {
//   try {
//     const { page = 1, limit = 20 } = req.query;
//     const skip = (page - 1) * limit;

//     const user = await User.findById(req.user._id)
//       .select('wallet.transactions');

//     // Paginate transactions
//     const transactions = user.wallet.transactions
//       .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
//       .slice(skip, skip + parseInt(limit));

//     res.json({
//       success: true,
//       transactions,
//       pagination: {
//         page: parseInt(page),
//         limit: parseInt(limit),
//         total: user.wallet.transactions.length,
//         totalPages: Math.ceil(user.wallet.transactions.length / limit)
//       }
//     });
//   } catch (error) {
//     console.error('Get wallet transactions error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch wallet transactions'
//     });
//   }
// };

export const getLoyaltyInfo = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('loyalty stats');

    const loyaltyInfo = {
      points: user.loyalty.points,
      tier: user.loyalty.tier,
      joinedDate: user.loyalty.joinedDate,
      totalOrders: user.stats.totalOrders,
      totalSpent: user.stats.totalSpent,
      nextTier: getNextTierInfo(user.loyalty.tier, user.loyalty.points)
    };

    res.json({
      success: true,
      loyalty: loyaltyInfo
    });
  } catch (error) {
    console.error('Get loyalty info error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch loyalty information'
    });
  }
};

export const getDashboardStats = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('stats loyalty wallet addresses');

    const stats = {
      totalOrders: user.stats.totalOrders,
      totalSpent: user.stats.totalSpent,
      lastOrderDate: user.stats.lastOrderDate,
      loyaltyPoints: user.loyalty.points,
      loyaltyTier: user.loyalty.tier,
      walletBalance: user.wallet.balance,
      savedAddresses: user.addresses.length,
      memberSince: user.loyalty.joinedDate
    };

    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard statistics'
    });
  }
};

// Helper function to get next tier information
function getNextTierInfo(currentTier, currentPoints) {
  const tiers = {
    bronze: { next: 'silver', pointsNeeded: 100 - currentPoints },
    silver: { next: 'gold', pointsNeeded: 500 - currentPoints },
    gold: { next: 'platinum', pointsNeeded: 1000 - currentPoints },
    platinum: { next: null, pointsNeeded: 0 }
  };

  return tiers[currentTier] || tiers.bronze;
}

// Admin functions (for future use)
export const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '' } = req.query;
    const skip = (page - 1) * limit;

    const filter = { isActive: true };
    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { phone: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') }
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-otp -__v -wallet.transactions')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      User.countDocuments(filter)
    ]);

    res.json({
      success: true,
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users'
    });
  }
};

export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-otp -__v');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user'
    });
  }
};