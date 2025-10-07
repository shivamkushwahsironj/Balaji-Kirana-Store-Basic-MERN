import React, { useState, useEffect } from 'react';
import { MapPin, Plus, Check, Clock, X } from 'lucide-react';
import { useUser } from '../../context/UserContext';

const AddressStep = ({
  selectedAddress,
  deliverySlot,
  onAddressSelect,
  onDeliverySlotSelect,
  onNotesChange,
  onNext
}) => {
  const { addresses, addNewAddress } = useUser();
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    name: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: '',
    phone: '',
    type: 'home',
    isDefault: false
  });

  const deliverySlots = [
    { id: 'slot1', label: '9:00 AM - 12:00 PM', available: true },
    { id: 'slot2', label: '12:00 PM - 3:00 PM', available: true },
    { id: 'slot3', label: '3:00 PM - 6:00 PM', available: true },
    { id: 'slot4', label: '6:00 PM - 9:00 PM', available: true }
  ];

  useEffect(() => {
    console.log('🔍 AddressStep Debug:', {
      addresses: addresses,
      selectedAddress: selectedAddress,
      addressesCount: addresses?.length,
      isSelectedValid: !!selectedAddress && !!selectedAddress._id,
      selectedAddressId: selectedAddress?._id
    });
  }, [addresses, selectedAddress]);

  // ✅ FIX: Better address auto-selection
  useEffect(() => {
    if (addresses && addresses.length > 0 && !selectedAddress) {
      const defaultAddress = addresses.find(addr => addr.isDefault) || addresses[0];
      if (defaultAddress && defaultAddress._id) {
        console.log('📍 Auto-selecting address:', defaultAddress);
        onAddressSelect(defaultAddress);
      }
    }
  }, [addresses, selectedAddress, onAddressSelect]);

  // ✅ FIX: Handle new address form submission
  const handleAddAddress = async () => {
    // Pincode validation
    if (!newAddress.pincode || newAddress.pincode.length !== 6 || !/^\d+$/.test(newAddress.pincode)) {
      alert('Please enter a valid 6-digit pincode');
      return;
    }

    // Other validations
    if (!newAddress.name || !newAddress.line1 || !newAddress.city || !newAddress.state) {
      alert('Please fill all required fields (*)');
      return;
    }

    try {
      console.log('🔄 Adding new address:', newAddress);
      
      const result = await addNewAddress({
        name: newAddress.name,
        line1: newAddress.line1,
        line2: newAddress.line2 || '',
        city: newAddress.city,
        state: newAddress.state,
        pincode: newAddress.pincode,
        phone: newAddress.phone || '',
        type: newAddress.type,
        isDefault: newAddress.isDefault || false
      });

      if (result.success) {
        console.log('✅ Address added successfully');
        
        // ✅ FIX: Auto-select the newly added address
        if (result.address) {
          console.log('📍 Selecting newly added address:', result.address);
          onAddressSelect(result.address);
        }
        
        // Reset form
        setNewAddress({
          name: '', line1: '', line2: '', city: '', state: '', pincode: '', phone: '', type: 'home', isDefault: false
        });
        setShowAddressForm(false);
      } else {
        alert(result.error?.message || 'Failed to add address');
      }
    } catch (error) {
      console.error('❌ Address add error:', error);
      alert('Failed to add address. Please try again.');
    }
  };

  // ✅ FIX: Better address selection handler
  const handleAddressSelect = (address) => {
    console.log('📍 Address selected:', address);
    if (address && address._id) {
      onAddressSelect(address);
    } else {
      console.error('❌ Invalid address selected:', address);
    }
  };

  // ✅ FIX: Better validation for next button
  const isNextDisabled = !selectedAddress || !selectedAddress._id || !deliverySlot;

  const handleNextClick = () => {
    console.log('🚀 Next button clicked - Current state:', {
      selectedAddress: selectedAddress,
      deliverySlot: deliverySlot,
      isNextDisabled: isNextDisabled
    });
    
    if (!isNextDisabled) {
      onNext();
    } else {
      console.log('❌ Cannot proceed - Missing:', {
        address: !selectedAddress,
        deliverySlot: !deliverySlot
      });
      
      if (!selectedAddress) {
        alert('Please select a delivery address');
      } else if (!deliverySlot) {
        alert('Please select a delivery time slot');
      }
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-xl font-semibold mb-6">Delivery Information</h2>

      {/* ✅ Debug Section - Remove in production */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
        <p className="text-blue-800 text-sm">
          <strong>Debug Info:</strong> Addresses: {addresses?.length || 0} | 
          Selected: {selectedAddress ? 'Yes' : 'No'} | 
          Delivery Slot: {deliverySlot || 'Not selected'} |
          Button: {isNextDisabled ? 'Disabled' : 'Enabled'}
        </p>
      </div>

      {/* Address Selection */}
      <div className="mb-8">
        <h3 className="font-medium mb-4 flex items-center">
          <MapPin className="w-5 h-5 mr-2 text-kirana-green" />
          Select Delivery Address
          <span className="text-red-500 ml-1">*</span>
        </h3>

        {addresses && addresses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {addresses.map((address) => (
              <div
                key={address._id}
                onClick={() => handleAddressSelect(address)}
                className={`border-2 rounded-lg p-4 cursor-pointer transition-all duration-200 ${
                  selectedAddress?._id === address._id
                    ? 'border-kirana-green bg-green-50 shadow-sm'
                    : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="font-medium">{address.name}</span>
                  {selectedAddress?._id === address._id && (
                    <Check className="w-4 h-4 text-kirana-green" />
                  )}
                </div>
                <p className="text-sm text-gray-600">{address.line1}</p>
                {address.line2 && <p className="text-sm text-gray-600">{address.line2}</p>}
                <p className="text-sm text-gray-600">{address.city}, {address.state} - {address.pincode}</p>
                <p className="text-sm text-gray-600">Phone: {address.phone}</p>
                <div className="flex justify-between items-center mt-2">
                  {address.isDefault && (
                    <span className="inline-block bg-kirana-green text-white text-xs px-2 py-1 rounded-full">
                      Default
                    </span>
                  )}
                  <span className="text-xs text-gray-500 capitalize">{address.type}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
            <p className="text-yellow-800">No addresses found. Please add a delivery address.</p>
          </div>
        )}

        {/* Add New Address Button */}
        <button
          onClick={() => setShowAddressForm(true)}
          className="flex items-center text-kirana-green hover:text-green-700 mb-4 font-medium"
        >
          <Plus className="w-4 h-4 mr-1" />
          Add New Address
        </button>

        {/* Add Address Form */}
        {showAddressForm && (
          <div className="mt-4 p-4 border border-gray-200 rounded-lg bg-gray-50">
            <div className="flex justify-between items-center mb-3">
              <h4 className="font-medium">Add New Address</h4>
              <button
                onClick={() => setShowAddressForm(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <input
                  type="text"
                  placeholder="Full Name *"
                  value={newAddress.name}
                  onChange={(e) => setNewAddress({ ...newAddress, name: e.target.value })}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-kirana-green focus:border-transparent"
                />
              </div>
              <div>
                <input
                  type="text"
                  placeholder="Phone Number"
                  value={newAddress.phone}
                  onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value.replace(/\D/g, '') })}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-kirana-green focus:border-transparent"
                  maxLength={10}
                />
              </div>
              <div className="md:col-span-2">
                <input
                  type="text"
                  placeholder="Address Line 1 *"
                  value={newAddress.line1}
                  onChange={(e) => setNewAddress({ ...newAddress, line1: e.target.value })}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-kirana-green focus:border-transparent"
                />
              </div>
              <div className="md:col-span-2">
                <input
                  type="text"
                  placeholder="Address Line 2 (Optional)"
                  value={newAddress.line2}
                  onChange={(e) => setNewAddress({ ...newAddress, line2: e.target.value })}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-kirana-green focus:border-transparent"
                />
              </div>
              <div>
                <input
                  type="text"
                  placeholder="City *"
                  value={newAddress.city}
                  onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-kirana-green focus:border-transparent"
                />
              </div>
              <div>
                <input
                  type="text"
                  placeholder="State *"
                  value={newAddress.state}
                  onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-kirana-green focus:border-transparent"
                />
              </div>
              <div>
                <input
                  type="text"
                  placeholder="Pincode *"
                  value={newAddress.pincode}
                  onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-kirana-green focus:border-transparent"
                  maxLength={6}
                />
              </div>
              <div>
                <select
                  value={newAddress.type}
                  onChange={(e) => setNewAddress({ ...newAddress, type: e.target.value })}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-kirana-green focus:border-transparent"
                >
                  <option value="home">Home</option>
                  <option value="work">Work</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
            
            <div className="flex items-center mt-3">
              <input
                type="checkbox"
                id="defaultAddress"
                checked={newAddress.isDefault}
                onChange={(e) => setNewAddress({ ...newAddress, isDefault: e.target.checked })}
                className="mr-2 h-4 w-4 text-kirana-green focus:ring-kirana-green border-gray-300 rounded"
              />
              <label htmlFor="defaultAddress" className="text-sm text-gray-700">
                Set as default address
              </label>
            </div>
            
            <div className="flex space-x-2 mt-4">
              <button
                onClick={handleAddAddress}
                className="bg-kirana-green text-white px-4 py-2 rounded text-sm hover:bg-green-700 transition-colors font-medium"
              >
                Save Address
              </button>
              <button
                onClick={() => {
                  setShowAddressForm(false);
                  setNewAddress({
                    name: '', line1: '', line2: '', city: '', state: '', pincode: '', phone: '', type: 'home', isDefault: false
                  });
                }}
                className="bg-gray-200 text-gray-700 px-4 py-2 rounded text-sm hover:bg-gray-300 transition-colors font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Delivery Slot Selection */}
      <div className="mb-6">
        <h3 className="font-medium mb-4 flex items-center">
          <Clock className="w-5 h-5 mr-2 text-kirana-green" />
          Preferred Delivery Time
          <span className="text-red-500 ml-1">*</span>
        </h3>
        
        <div className="grid grid-cols-2 gap-3">
          {deliverySlots.map((slot) => (
            <button
              key={slot.id}
              onClick={() => onDeliverySlotSelect(slot.label)}
              className={`p-3 border rounded-lg text-left transition-all duration-200 ${
                deliverySlot === slot.label
                  ? 'border-kirana-green bg-green-50 text-kirana-green shadow-sm'
                  : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
              }`}
            >
              <div className="font-medium">{slot.label}</div>
              {slot.available && (
                <div className="text-xs text-green-600 mt-1">Available</div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Order Notes */}
      <div className="mb-6">
        <h3 className="font-medium mb-2">Delivery Instructions (Optional)</h3>
        <textarea
          placeholder="Any special instructions for delivery..."
          rows={3}
          onChange={(e) => onNotesChange(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-kirana-green focus:border-transparent resize-none"
        />
      </div>

      {/* ✅ FIXED Navigation Button */}
      <div className="flex justify-end">
        <button
          onClick={handleNextClick}
          disabled={isNextDisabled}
          className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
            isNextDisabled
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-kirana-green text-white hover:bg-green-700 shadow-lg hover:shadow-xl transform hover:scale-105'
          }`}
        >
          {isNextDisabled ? 'Select Address & Time to Continue' : 'Continue to Payment'}
        </button>
      </div>
    </div>
  );
};

export default AddressStep;