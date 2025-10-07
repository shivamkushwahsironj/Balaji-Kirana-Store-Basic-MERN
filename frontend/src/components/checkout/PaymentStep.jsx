import React, { useState, useEffect, memo } from 'react';
import { CreditCard, Smartphone, Wallet, Building, Check, Info } from 'lucide-react';

// ✅ Credit Card Form Component
const CreditCardForm = memo(({ onCardDetailsChange }) => {
  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: ''
  });

  const handleChange = (field, value) => {
    let formattedValue = value;
    
    // ✅ Format card number with spaces
    if (field === 'number') {
      formattedValue = value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
      if (formattedValue.length > 19) formattedValue = formattedValue.substring(0, 19);
    }
    
    // ✅ Format expiry date
    if (field === 'expiry') {
      formattedValue = value.replace(/\D/g, '').replace(/(\d{2})(\d)/, '$1/$2');
      if (formattedValue.length > 5) formattedValue = formattedValue.substring(0, 5);
    }
    
    // ✅ Format CVV
    if (field === 'cvv') {
      formattedValue = value.replace(/\D/g, '').substring(0, 3);
    }

    const newDetails = {
      ...cardDetails,
      [field]: formattedValue
    };
    
    setCardDetails(newDetails);
    onCardDetailsChange(newDetails);
  };

  const getCardType = (number) => {
    const cleanNumber = number.replace(/\s/g, '');
    if (/^4/.test(cleanNumber)) return 'visa';
    if (/^5[1-5]/.test(cleanNumber)) return 'mastercard';
    if (/^6(?:011|5)/.test(cleanNumber)) return 'discover';
    if (/^3[47]/.test(cleanNumber)) return 'amex';
    if (/^6(?:2|4|5)/.test(cleanNumber)) return 'rupay';
    return 'unknown';
  };

  const cardType = getCardType(cardDetails.number);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-sm font-medium mb-2">Card Number</label>
          <div className="relative">
            <input
              type="text"
              placeholder="1234 5678 9012 3456"
              value={cardDetails.number}
              onChange={(e) => handleChange('number', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 pl-12 focus:ring-2 focus:ring-kirana-green focus:border-transparent"
              maxLength={19}
            />
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
              {cardType !== 'unknown' && (
                <img 
                  src={`/${cardType}.png`} 
                  alt={cardType}
                  className="w-6 h-6"
                />
              )}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Expiry Date</label>
          <input
            type="text"
            placeholder="MM/YY"
            value={cardDetails.expiry}
            onChange={(e) => handleChange('expiry', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-kirana-green focus:border-transparent"
            maxLength={5}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">CVV</label>
          <input
            type="text"
            placeholder="123"
            value={cardDetails.cvv}
            onChange={(e) => handleChange('cvv', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-kirana-green focus:border-transparent"
            maxLength={3}
          />
        </div>

        <div className="col-span-2">
          <label className="block text-sm font-medium mb-2">Cardholder Name</label>
          <input
            type="text"
            placeholder="John Doe"
            value={cardDetails.name}
            onChange={(e) => handleChange('name', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-kirana-green focus:border-transparent"
          />
        </div>
      </div>

      <div className="flex space-x-2">
        <img src="/visa.png" alt="Visa" className="h-6" />
        <img src="/mastercard.png" alt="Mastercard" className="h-6" />
        <img src="/rupay.png" alt="RuPay" className="h-6" />
      </div>
    </div>
  );
});

// ✅ UPI Payment Form
const UPIPaymentForm = memo(({ onUPIChange }) => {
  const [upiId, setUpiId] = useState('');

  const handleUpiChange = (value) => {
    setUpiId(value);
    onUPIChange(value);
  };

  const isValidUPI = upiId.includes('@') && upiId.length > 5;

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">UPI ID</label>
        <input
          type="text"
          placeholder="yourname@upi"
          value={upiId}
          onChange={(e) => handleUpiChange(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-kirana-green focus:border-transparent"
        />
        {upiId && !isValidUPI && (
          <p className="text-red-600 text-sm mt-1">Please enter a valid UPI ID</p>
        )}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <div className="flex items-center text-blue-800">
          <Info className="w-4 h-4 mr-2" />
          <span className="text-sm">Supported: Google Pay, PhonePe, Paytm, BHIM UPI</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button className="border border-gray-300 rounded-lg p-3 hover:border-kirana-green text-center">
          <img src="data:image/jpeg;base64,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" alt="Google Pay" className="h-6 mx-auto mb-1" />
          <span className="text-xs">Google Pay</span>
        </button>
        <button className="border border-gray-300 rounded-lg p-3 hover:border-kirana-green text-center">
          <img src="data:image/png;base64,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" alt="PhonePe" className="h-6 mx-auto mb-1" />
          <span className="text-xs">PhonePe</span>
        </button>
        <button className="border border-gray-300 rounded-lg p-3 hover:border-kirana-green text-center">
          <img src="data:image/png;base64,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" alt="Paytm" className="h-6 mx-auto mb-1" />
          <span className="text-xs">Paytm</span>
        </button>
        <button className="border border-gray-300 rounded-lg p-3 hover:border-kirana-green text-center">
          <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ_aEnL5spPg9h-UVPW7Ve_tnPjFqcExQ1MDw&s" alt="BHIM" className="h-6 mx-auto mb-1" />
          <span className="text-xs">BHIM</span>
        </button>
      </div>
    </div>
  );
});

// ✅ Net Banking Form
const NetBankingForm = memo(({ onBankSelect }) => {
  const [selectedBank, setSelectedBank] = useState('');

  const banks = [
    { code: 'SBIN', name: 'State Bank of India' },
    { code: 'HDFC', name: 'HDFC Bank' },
    { code: 'ICIC', name: 'ICICI Bank' },
    { code: 'AXIS', name: 'Axis Bank' },
    { code: 'KKBK', name: 'Kotak Mahindra Bank' },
    { code: 'YESB', name: 'Yes Bank' },
    { code: 'UBIN', name: 'Union Bank of India' },
    { code: 'CNRB', name: 'Canara Bank' }
  ];

  const handleBankSelect = (bankCode) => {
    setSelectedBank(bankCode);
    onBankSelect(bankCode);
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">Select Your Bank</label>
        <select
          value={selectedBank}
          onChange={(e) => handleBankSelect(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-kirana-green focus:border-transparent"
        >
          <option value="">Select your bank</option>
          {banks.map(bank => (
            <option key={bank.code} value={bank.code}>
              {bank.name}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
        <div className="flex items-center text-yellow-800">
          <Info className="w-4 h-4 mr-2" />
          <span className="text-sm">You will be redirected to your bank's secure portal for payment</span>
        </div>
      </div>
    </div>
  );
});

// ✅ Wallet Payment Form
const WalletPaymentForm = memo(({ onWalletSelect }) => {
  const [selectedWallet, setSelectedWallet] = useState('');

  const wallets = [
    { code: 'phonepe', name: 'PhonePe', icon: 'data:image/png;base64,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' },
    { code: 'paytm', name: 'Paytm', icon: 'data:image/png;base64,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' },
    { code: 'amazonpay', name: 'Amazon Pay', icon: 'data:image/png;base64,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' },
    { code: 'mobikwik', name: 'MobiKwik', icon: 'https://iconape.com/wp-content/files/sv/352400/svg/352400.svg' }
  ];

  const handleWalletSelect = (walletCode) => {
    setSelectedWallet(walletCode);
    onWalletSelect(walletCode);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {wallets.map(wallet => (
          <button
            key={wallet.code}
            onClick={() => handleWalletSelect(wallet.code)}
            className={`border-2 rounded-lg p-4 text-center transition-colors ${
              selectedWallet === wallet.code
                ? 'border-kirana-green bg-green-50'
                : 'border-gray-300 hover:border-gray-400'
            }`}
          >
            <img src={wallet.icon} alt={wallet.name} className="h-8 mx-auto mb-2" />
            <span className="text-sm font-medium">{wallet.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
});

// ✅ Payment Method Component
const PaymentMethod = memo(({ method, selected, onSelect, icon: Icon, title, description }) => (
  <div
    onClick={() => onSelect(method)}
    className={`border-2 rounded-lg p-4 cursor-pointer transition-all duration-200 ${
      selected ? 'border-kirana-green bg-green-50 shadow-sm' : 'border-gray-200 hover:border-gray-300'
    }`}
  >
    <div className="flex items-center justify-between mb-2">
      <div className="flex items-center space-x-3">
        <div className={`p-2 rounded-full ${selected ? 'bg-kirana-green text-white' : 'bg-gray-100 text-gray-600'}`}>
          <Icon className="w-4 h-4" />
        </div>
        <div>
          <span className="font-medium">{title}</span>
          <span className="text-sm text-gray-600 block">{description}</span>
        </div>
      </div>
      {selected && <Check className="w-5 h-5 text-kirana-green" />}
    </div>
  </div>
));

// ✅ Main Payment Step Component
const PaymentStep = memo(({ 
  paymentMethod, 
  onPaymentMethodSelect, 
  onPaymentDetailsChange,
  onBack, 
  onNext 
}) => {
  const [paymentDetails, setPaymentDetails] = useState({});

  const paymentMethods = [
    {
      method: 'card',
      icon: CreditCard,
      title: 'Credit/Debit Card',
      description: 'Pay using Visa, Mastercard, RuPay'
    },
    {
      method: 'upi',
      icon: Smartphone,
      title: 'UPI Payment',
      description: 'Instant payment using UPI apps'
    },
    {
      method: 'netbanking',
      icon: Building,
      title: 'Net Banking',
      description: 'Pay using your bank account'
    },
    {
      method: 'wallet',
      icon: Wallet,
      title: 'Digital Wallet',
      description: 'PhonePe, Paytm, Amazon Pay'
    }
  ];

  const handlePaymentDetailsChange = (details) => {
    setPaymentDetails(details);
    onPaymentDetailsChange({
      method: paymentMethod,
      details: details
    });
  };

  const canProceed = () => {
    if (!paymentMethod) return false;

    switch (paymentMethod) {
      case 'card':
        return paymentDetails.number && paymentDetails.expiry && paymentDetails.cvv && paymentDetails.name;
      case 'upi':
        return paymentDetails.upiId && paymentDetails.upiId.includes('@');
      case 'netbanking':
        return paymentDetails.bankCode;
      case 'wallet':
        return paymentDetails.walletCode;
      default:
        return false;
    }
  };

  const renderPaymentForm = () => {
    switch (paymentMethod) {
      case 'card':
        return <CreditCardForm onCardDetailsChange={(details) => handlePaymentDetailsChange(details)} />;
      case 'upi':
        return <UPIPaymentForm onUPIChange={(upiId) => handlePaymentDetailsChange({ upiId })} />;
      case 'netbanking':
        return <NetBankingForm onBankSelect={(bankCode) => handlePaymentDetailsChange({ bankCode })} />;
      case 'wallet':
        return <WalletPaymentForm onWalletSelect={(walletCode) => handlePaymentDetailsChange({ walletCode })} />;
      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-xl font-semibold mb-2">Payment Method</h2>
      <p className="text-gray-600 mb-6">💳 Select your preferred payment method</p>

      {/* Payment Methods */}
      <div className="space-y-3 mb-6">
        {paymentMethods.map(pm => (
          <PaymentMethod
            key={pm.method}
            method={pm.method}
            selected={paymentMethod === pm.method}
            onSelect={onPaymentMethodSelect}
            icon={pm.icon}
            title={pm.title}
            description={pm.description}
          />
        ))}
      </div>

      {/* Payment Details Form */}
      {paymentMethod && (
        <div className="mb-6">
          <h3 className="font-semibold mb-4">Payment Details</h3>
          {renderPaymentForm()}
        </div>
      )}

      {/* Security Notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <div className="flex items-center text-blue-800">
          <Check className="w-4 h-4 mr-2" />
          <span className="text-sm">Your payment details are secure and encrypted</span>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={onBack}
          className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
        >
          Back to Address
        </button>
        <button
          onClick={onNext}
          disabled={!canProceed()}
          className="bg-kirana-green text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Review & Pay
        </button>
      </div>
    </div>
  );
});

export default PaymentStep;