import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { useAuth } from '../context/AuthContext';
import { 
  User, Mail, Phone, MapPin, Calendar, Gift, Wallet, 
  Edit3, Save, X, Plus, Trash2, Shield, Bell, CreditCard 
} from 'lucide-react';

const ProfilePage = () => {
  const { userProfile, addresses, wallet, loyalty, loading, updateProfile, addNewAddress, updateUserAddress, deleteUserAddress } = useUser();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] = useState({});
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (userProfile) {
      setEditData({
        name: userProfile.name || '',
        email: userProfile.email || '',
        dateOfBirth: userProfile.dateOfBirth ? new Date(userProfile.dateOfBirth).toISOString().split('T')[0] : '',
        gender: userProfile.gender || 'prefer_not_to_say'
      });
    }
  }, [userProfile]);

  const handleSaveProfile = async () => {
    try {
      const result = await updateProfile(editData);
      if (result.success) {
        setMessage('Profile updated successfully!');
        setIsEditing(false);
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(result.error?.message || 'Failed to update profile');
      }
    } catch (error) {
      setMessage('Error updating profile');
    }
  };

  const handleAddAddress = async () => {
    try {
      const result = await addNewAddress({
        ...addressForm,
        isDefault: addresses.length === 0 // Set as default if first address
      });
      
      if (result.success) {
        setMessage('Address added successfully!');
        setShowAddressForm(false);
        setAddressForm({});
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(result.error?.message || 'Failed to add address');
      }
    } catch (error) {
      setMessage('Error adding address');
    }
  };

  const handleDeleteAddress = async (addressId) => {
    if (window.confirm('Are you sure you want to delete this address?')) {
      try {
        const result = await deleteUserAddress(addressId);
        if (result.success) {
          setMessage('Address deleted successfully!');
          setTimeout(() => setMessage(''), 3000);
        }
      } catch (error) {
        setMessage('Error deleting address');
      }
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getTierColor = (tier) => {
    const colors = {
      bronze: 'text-amber-600 bg-amber-50 border-amber-200',
      silver: 'text-gray-600 bg-gray-50 border-gray-200',
      gold: 'text-yellow-600 bg-yellow-50 border-yellow-200',
      platinum: 'text-purple-600 bg-purple-50 border-purple-200'
    };
    return colors[tier] || colors.bronze;
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-64 mb-6"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="h-32 bg-gray-200 rounded"></div>
              <div className="h-32 bg-gray-200 rounded"></div>
            </div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <User className="w-12 h-12 text-yellow-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Please Login</h2>
          <p className="text-gray-600 mb-4">You need to be logged in to view your profile.</p>
          <a href="/login" className="btn-primary">Login Now</a>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold text-gray-900 mb-2">My Profile</h1>
        <p className="text-gray-600">Manage your account settings and preferences</p>
      </div>

      {message && (
        <div className={`mb-6 p-4 rounded-lg ${
          message.includes('success') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
        }`}>
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Navigation */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sticky top-4">
            <nav className="space-y-2">
              {[
                { id: 'profile', label: 'Profile', icon: User },
                { id: 'addresses', label: 'Addresses', icon: MapPin },
                { id: 'wallet', label: 'Wallet & Loyalty', icon: Wallet },
                { id: 'preferences', label: 'Preferences', icon: Settings },
                { id: 'security', label: 'Security', icon: Shield }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${
                    activeTab === item.id
                      ? 'bg-kirana-green text-white'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>

            {/* Quick Stats */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Member since</span>
                  <span className="font-medium">
                    {loyalty?.joinedDate ? formatDate(loyalty.joinedDate) : 'Recently'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Orders</span>
                  <span className="font-medium">{userProfile?.stats?.totalOrders || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Loyalty Tier</span>
                  <span className={`font-medium capitalize ${getTierColor(loyalty?.tier).split(' ')[0]}`}>
                    {loyalty?.tier || 'bronze'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">Personal Information</h2>
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center space-x-2 text-kirana-green hover:text-green-700"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>Edit Profile</span>
                  </button>
                ) : (
                  <div className="flex space-x-2">
                    <button
                      onClick={handleSaveProfile}
                      className="flex items-center space-x-2 bg-kirana-green text-white px-3 py-1 rounded-lg"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save</span>
                    </button>
                    <button
                      onClick={() => setIsEditing(false)}
                      className="flex items-center space-x-2 bg-gray-200 text-gray-700 px-3 py-1 rounded-lg"
                    >
                      <X className="w-4 h-4" />
                      <span>Cancel</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editData.name}
                      onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                      className="input-field"
                    />
                  ) : (
                    <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                      <User className="w-4 h-4 text-gray-400" />
                      <span>{userProfile?.name || 'Not set'}</span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  {isEditing ? (
                    <input
                      type="email"
                      value={editData.email}
                      onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                      className="input-field"
                    />
                  ) : (
                    <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span>{userProfile?.email || 'Not set'}</span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                  <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span>{user?.phone}</span>
                    {userProfile?.phoneVerified && (
                      <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">Verified</span>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
                  {isEditing ? (
                    <input
                      type="date"
                      value={editData.dateOfBirth}
                      onChange={(e) => setEditData({ ...editData, dateOfBirth: e.target.value })}
                      className="input-field"
                    />
                  ) : (
                    <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span>{userProfile?.dateOfBirth ? formatDate(userProfile.dateOfBirth) : 'Not set'}</span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                  {isEditing ? (
                    <select
                      value={editData.gender}
                      onChange={(e) => setEditData({ ...editData, gender: e.target.value })}
                      className="input-field"
                    >
                      <option value="prefer_not_to_say">Prefer not to say</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  ) : (
                    <div className="p-3 bg-gray-50 rounded-lg capitalize">
                      {userProfile?.gender?.replace(/_/g, ' ') || 'Not set'}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Addresses Tab */}
          {activeTab === 'addresses' && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">Saved Addresses</h2>
                <button
                  onClick={() => setShowAddressForm(true)}
                  className="flex items-center space-x-2 bg-kirana-green text-white px-4 py-2 rounded-lg hover:bg-green-700"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Address</span>
                </button>
              </div>

              {showAddressForm && (
                <div className="mb-6 p-4 border border-gray-200 rounded-lg">
                  <h3 className="font-semibold mb-4">Add New Address</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={addressForm.name || ''}
                      onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })}
                      className="input-field"
                    />
                    <input
                      type="text"
                      placeholder="Phone"
                      value={addressForm.phone || ''}
                      onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                      className="input-field"
                    />
                    <input
                      type="text"
                      placeholder="Address Line 1"
                      value={addressForm.line1 || ''}
                      onChange={(e) => setAddressForm({ ...addressForm, line1: e.target.value })}
                      className="input-field md:col-span-2"
                    />
                    <input
                      type="text"
                      placeholder="Address Line 2 (Optional)"
                      value={addressForm.line2 || ''}
                      onChange={(e) => setAddressForm({ ...addressForm, line2: e.target.value })}
                      className="input-field md:col-span-2"
                    />
                    <input
                      type="text"
                      placeholder="City"
                      value={addressForm.city || ''}
                      onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                      className="input-field"
                    />
                    <input
                      type="text"
                      placeholder="State"
                      value={addressForm.state || ''}
                      onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                      className="input-field"
                    />
                    <input
                      type="text"
                      placeholder="Pincode"
                      value={addressForm.pincode || ''}
                      onChange={(e) => setAddressForm({ ...addressForm, pincode: e.target.value })}
                      className="input-field"
                    />
                    <div className="md:col-span-2 flex space-x-4">
                      <button
                        onClick={handleAddAddress}
                        className="btn-primary"
                      >
                        Save Address
                      </button>
                      <button
                        onClick={() => {
                          setShowAddressForm(false);
                          setAddressForm({});
                        }}
                        className="btn-secondary"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {addresses.length === 0 ? (
                  <div className="md:col-span-2 text-center py-8">
                    <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">No addresses saved yet.</p>
                  </div>
                ) : (
                  addresses.map((address) => (
                    <div key={address._id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="font-semibold">{address.name}</span>
                          {address.isDefault && (
                            <span className="ml-2 bg-kirana-green text-white text-xs px-2 py-1 rounded-full">Default</span>
                          )}
                        </div>
                        <button
                          onClick={() => handleDeleteAddress(address._id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-sm text-gray-600">{address.line1}</p>
                      {address.line2 && <p className="text-sm text-gray-600">{address.line2}</p>}
                      <p className="text-sm text-gray-600">{address.city}, {address.state} - {address.pincode}</p>
                      <p className="text-sm text-gray-600">Phone: {address.phone}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Wallet & Loyalty Tab */}
          {activeTab === 'wallet' && (
            <div className="space-y-6">
              {/* Wallet Card */}
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Wallet Balance</h3>
                    <p className="text-3xl font-bold">₹{wallet?.balance || 0}</p>
                    <p className="text-blue-100 mt-2">Available for purchases</p>
                  </div>
                  <Wallet className="w-12 h-12 opacity-80" />
                </div>
              </div>

              {/* Loyalty Card */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Loyalty Program</h3>
                  <div className={`px-3 py-1 rounded-full border capitalize ${getTierColor(loyalty?.tier)}`}>
                    {loyalty?.tier || 'bronze'} Tier
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-kirana-green">{loyalty?.points || 0}</div>
                    <div className="text-sm text-gray-600">Points Earned</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">{userProfile?.stats?.totalOrders || 0}</div>
                    <div className="text-sm text-gray-600">Total Orders</div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-semibold mb-2">Benefits</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Earn 1 point for every ₹10 spent</li>
                    <li>• 100 points = ₹10 discount</li>
                    <li>• Exclusive offers for higher tiers</li>
                    <li>• Early access to sales</li>
                  </ul>
                </div>
              </div>

              {/* Recent Transactions */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold mb-4">Recent Transactions</h3>
                {wallet?.transactions?.length > 0 ? (
                  <div className="space-y-3">
                    {wallet.transactions.slice(0, 5).map((transaction, index) => (
                      <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100">
                        <div>
                          <p claassName="font-medium">{transaction.description}</p>
                          <p className="text-sm text-gray-600">
                            {new Date(transaction.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <span className={`font-semibold ${
                          transaction.type === 'credit' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {transaction.type === 'credit' ? '+' : '-'}₹{Math.abs(transaction.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-600 text-center py-4">No transactions yet</p>
                )}
              </div>
            </div>
          )}

          {/* Preferences Tab */}
          {activeTab === 'preferences' && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold mb-6">Preferences</h2>
              
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-4">Notification Preferences</h3>
                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input type="checkbox" defaultChecked className="text-kirana-green" />
                      <span className="ml-2">Order updates and delivery notifications</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" defaultChecked className="text-kirana-green" />
                      <span className="ml-2">Promotional offers and discounts</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" defaultChecked className="text-kirana-green" />
                      <span className="ml-2">Product recommendations</span>
                    </label>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-4">Communication Preferences</h3>
                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input type="checkbox" defaultChecked className="text-kirana-green" />
                      <span className="ml-2">Email communications</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" defaultChecked className="text-kirana-green" />
                      <span className="ml-2">SMS notifications</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" defaultChecked className="text-kirana-green" />
                      <span className="ml-2">Push notifications</span>
                    </label>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-4">Preferred Payment Method</h3>
                  <select className="input-field">
                    <option value="upi">UPI</option>
                    <option value="card">Credit/Debit Card</option>
                    <option value="netbanking">Net Banking</option>
                    <option value="cod">Cash on Delivery</option>
                    <option value="wallet">Wallet</option>
                  </select>
                </div>

                <button className="btn-primary">Save Preferences</button>
              </div>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold mb-6">Security & Privacy</h2>
              
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-4">Account Security</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-4 border border-gray-200 rounded-lg">
                      <div>
                        <p className="font-medium">Change Password</p>
                        <p className="text-sm text-gray-600">Update your password regularly</p>
                      </div>
                      <button className="btn-secondary">Change</button>
                    </div>
                    
                    <div className="flex justify-between items-center p-4 border border-gray-200 rounded-lg">
                      <div>
                        <p className="font-medium">Two-Factor Authentication</p>
                        <p className="text-sm text-gray-600">Add an extra layer of security</p>
                      </div>
                      <button className="btn-secondary">Enable</button>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-4">Privacy Settings</h3>
                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input type="checkbox" defaultChecked className="text-kirana-green" />
                      <span className="ml-2">Make profile visible to other users</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" defaultChecked className="text-kirana-green" />
                      <span className="ml-2">Allow personalized recommendations</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="text-kirana-green" />
                      <span className="ml-2">Share data with third-party partners</span>
                    </label>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h3 className="font-semibold mb-4 text-red-600">Danger Zone</h3>
                  <div className="space-y-4">
                    <button 
                      onClick={logout}
                      className="w-full bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 text-left"
                    >
                      Logout from all devices
                    </button>
                    <button className="w-full bg-red-100 text-red-600 py-2 px-4 rounded-lg hover:bg-red-200 text-left">
                      Delete Account
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Settings icon component
const Settings = (props) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

export default ProfilePage;















// // frontend/src/pages/ProfilePage.jsx - NEW FILE
// import React, { useState } from 'react';
// import { useAuth } from '../context/AuthContext';
// import { User, Phone, Mail, MapPin, Edit } from 'lucide-react';

// const ProfilePage = () => {
//   const { user } = useAuth();
//   const [isEditing, setIsEditing] = useState(false);
//   const [formData, setFormData] = useState({
//     name: user?.name || '',
//     email: user?.email || ''
//   });

//   const handleSave = () => {
//     // TODO: Update profile API call
//     setIsEditing(false);
//   };

//   if (!user) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <div className="text-center">
//           <p className="text-gray-600">Please login to view profile</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-50 py-8">
//       <div className="max-w-4xl mx-auto px-4">
//         <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          
//           {/* Profile Header */}
//           <div className="bg-kirana-green px-6 py-8 text-white">
//             <div className="flex items-center justify-between">
//               <div className="flex items-center space-x-4">
//                 <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
//                   <User className="w-10 h-10" />
//                 </div>
//                 <div>
//                   <h1 className="text-2xl font-bold">{user.name}</h1>
//                   <p className="text-green-100">Welcome to your profile</p>
//                 </div>
//               </div>
//               <button
//                 onClick={() => setIsEditing(!isEditing)}
//                 className="bg-white text-kirana-green px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors flex items-center space-x-2"
//               >
//                 <Edit className="w-4 h-4" />
//                 <span>{isEditing ? 'Cancel' : 'Edit'}</span>
//               </button>
//             </div>
//           </div>

//           {/* Profile Details */}
//           <div className="p-6">
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
//               {/* Personal Information */}
//               <div className="space-y-4">
//                 <h2 className="text-lg font-semibold text-gray-900">Personal Information</h2>
                
//                 <div className="space-y-3">
//                   <div className="flex items-center space-x-3">
//                     <User className="w-5 h-5 text-gray-400" />
//                     <div className="flex-1">
//                       <label className="block text-sm font-medium text-gray-500">Name</label>
//                       {isEditing ? (
//                         <input
//                           type="text"
//                           value={formData.name}
//                           onChange={(e) => setFormData({...formData, name: e.target.value})}
//                           className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-kirana-green focus:border-transparent"
//                         />
//                       ) : (
//                         <p className="text-gray-900">{user.name}</p>
//                       )}
//                     </div>
//                   </div>

//                   <div className="flex items-center space-x-3">
//                     <Phone className="w-5 h-5 text-gray-400" />
//                     <div>
//                       <label className="block text-sm font-medium text-gray-500">Phone</label>
//                       <p className="text-gray-900">{user.phone}</p>
//                     </div>
//                   </div>

//                   <div className="flex items-center space-x-3">
//                     <Mail className="w-5 h-5 text-gray-400" />
//                     <div className="flex-1">
//                       <label className="block text-sm font-medium text-gray-500">Email</label>
//                       {isEditing ? (
//                         <input
//                           type="email"
//                           value={formData.email}
//                           onChange={(e) => setFormData({...formData, email: e.target.value})}
//                           className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-kirana-green focus:border-transparent"
//                         />
//                       ) : (
//                         <p className="text-gray-900">{user.email || 'Not provided'}</p>
//                       )}
//                     </div>
//                   </div>
//                 </div>

//                 {isEditing && (
//                   <button
//                     onClick={handleSave}
//                     className="bg-kirana-green text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
//                   >
//                     Save Changes
//                   </button>
//                 )}
//               </div>

//               {/* Account Status */}
//               <div className="space-y-4">
//                 <h2 className="text-lg font-semibold text-gray-900">Account Status</h2>
                
//                 <div className="bg-green-50 border border-green-200 rounded-lg p-4">
//                   <div className="flex items-center justify-between">
//                     <span className="text-sm font-medium text-green-800">Phone Verified</span>
//                     <span className={`px-2 py-1 rounded-full text-xs font-medium ${
//                       user.phoneVerified 
//                         ? 'bg-green-100 text-green-800' 
//                         : 'bg-yellow-100 text-yellow-800'
//                     }`}>
//                       {user.phoneVerified ? 'Verified' : 'Pending'}
//                     </span>
//                   </div>
//                 </div>

//                 <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
//                   <div className="flex items-center space-x-3">
//                     <MapPin className="w-5 h-5 text-blue-500" />
//                     <div>
//                       <p className="text-sm font-medium text-blue-800">Delivery Addresses</p>
//                       <p className="text-xs text-blue-600">
//                         {user.addresses?.length || 0} addresses saved
//                       </p>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ProfilePage;