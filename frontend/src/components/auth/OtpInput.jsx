import React, { useRef, useEffect, useState } from 'react';

const OtpInput = ({ length = 6, value = '', onChange, onComplete, error }) => {
  const [otp, setOtp] = useState(Array(length).fill(''));
  const inputRefs = useRef([]);

  useEffect(() => {
    // Initialize with provided value
    if (value) {
      const newOtp = value.split('').slice(0, length);
      const filledOtp = [...newOtp, ...Array(length - newOtp.length).fill('')];
      setOtp(filledOtp);
    }
  }, [value, length]);

  const handleChange = (index, e) => {
    const value = e.target.value;
    
    // Allow only numbers
    if (!/^\d?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Join OTP and send to parent
    const otpValue = newOtp.join('');
    onChange(otpValue);

    // Auto-focus next input
    if (value && index < length - 1) {
      inputRefs.current[index + 1].focus();
    }

    // Check if OTP is complete
    if (otpValue.length === length) {
      onComplete(otpValue);
    }
  };

  const handleKeyDown = (index, e) => {
    // Handle backspace
    if (e.key === 'Backspace') {
      if (!otp[index] && index > 0) {
        // Move to previous input if current is empty
        inputRefs.current[index - 1].focus();
      }
      
      const newOtp = [...otp];
      newOtp[index] = '';
      setOtp(newOtp);
      onChange(newOtp.join(''));
    }
    
    // Handle arrow keys
    else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1].focus();
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').slice(0, length);
    const newOtp = pasteData.split('').slice(0, length);
    const filledOtp = [...newOtp, ...Array(length - newOtp.length).fill('')];
    
    setOtp(filledOtp);
    onChange(filledOtp.join(''));
    
    if (pasteData.length === length) {
      onComplete(pasteData);
    }
  };

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="flex space-x-3">
        {otp.map((digit, index) => (
          <input
            key={index}
            ref={(el) => (inputRefs.current[index] = el)}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(index, e)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            className={`
              w-14 h-14 text-2xl font-bold text-center border-2 rounded-xl
              focus:outline-none focus:ring-2 focus:ring-kirana-green focus:border-transparent
              transition-all duration-200
              ${error 
                ? 'border-red-300 bg-red-50 text-red-900' 
                : 'border-gray-300 bg-white text-gray-900'
              }
              ${digit ? 'border-kirana-green bg-green-50' : ''}
            `}
          />
        ))}
      </div>
      
      {error && (
        <p className="text-red-600 text-sm font-medium">{error}</p>
      )}
      
      <p className="text-gray-600 text-sm text-center">
        Enter the {length}-digit code sent to your phone
      </p>
    </div>
  );
};

export default OtpInput;