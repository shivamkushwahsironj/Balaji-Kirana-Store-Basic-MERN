// frontend/src/pages/LoginPage.jsx - FINAL FIXED VERSION
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Phone, Lock, ArrowRight, RotateCcw } from 'lucide-react';
import CountryCodeSelector from '../components/auth/CountryCodeSelector';
import OtpInput from '../components/auth/OtpInput';
import { countryCodes, defaultCountryCode } from '../data/countryCodes';

const LoginPage = () => {
  const [countryCode, setCountryCode] = useState(defaultCountryCode);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('phone');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [fullPhone, setFullPhone] = useState('');

  const { sendOTP, verifyOTP } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handlePhoneSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    const phoneDigits = phoneNumber.replace(/\D/g, '');
    
    if (phoneDigits.length < 6) {
      setError('Please enter a valid phone number (minimum 6 digits)');
      return;
    }

    const fullPhoneNumber = countryCode + phoneDigits;
    setFullPhone(fullPhoneNumber);
    setLoading(true);

    try {
      const result = await sendOTP(fullPhoneNumber);
      if (result.success) {
        setStep('otp');
        setCountdown(60);
        setError('');
      }
    } catch (err) {
      setError(err.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (enteredOtp) => {
    setError('');
    setLoading(true);

    try {
      const result = await verifyOTP(fullPhone, enteredOtp);
      
      if (result.success) {
        // ✅ SUCCESS - Redirect to home page
        console.log('✅ Login successful, redirecting...');
        navigate('/', { replace: true });
      }
    } catch (err) {
      console.error('OTP verification error:', err);
      setError(err.message || 'Failed to verify OTP');
      setOtp('');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (countdown > 0) return;

    setError('');
    setLoading(true);

    try {
      const result = await sendOTP(fullPhone);
      if (result.success) {
        setCountdown(60);
        setOtp('');
        setError('');
      }
    } catch (err) {
      setError(err.message || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (value) => {
    setOtp(value);
    setError('');
  };

  const handleOtpComplete = (value) => {
    if (value.length === 6) {
      handleOtpSubmit(value);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-kirana-green rounded-2xl flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-2xl">K</span>
          </div>
          <h2 className="mt-6 text-3xl font-heading font-bold text-gray-900">
            {step === 'phone' ? 'Welcome to Kirana Store' : 'Verify Your Phone'}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            {step === 'phone' ? 'Enter your phone number to continue' : `Enter OTP sent to ${fullPhone}`}
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-center">
            {error}
          </div>
        )}

        {/* Phone Number Form */}
        {step === 'phone' && (
          <form className="mt-8 space-y-6" onSubmit={handlePhoneSubmit}>
            <div className="space-y-4">
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <div className="flex space-x-3">
                  <CountryCodeSelector 
                    value={countryCode}
                    onChange={setCountryCode}
                    className="flex-shrink-0"
                  />
                  <div className="flex-1">
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        required
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                        placeholder="9876543210"
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-kirana-green focus:border-transparent outline-none transition-all duration-200"
                        maxLength={15}
                      />
                    </div>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Enter your phone number without country code
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || phoneNumber.length < 6}
              className="group relative w-full flex justify-center items-center py-3 px-4 border border-transparent text-base font-medium rounded-lg text-white bg-kirana-green hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-kirana-green disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 shadow-lg"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <>
                  Send OTP
                  <ArrowRight className="ml-2 w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* OTP Verification Form */}
        {step === 'otp' && (
          <div className="mt-8 space-y-6">
            <OtpInput
              value={otp}
              onChange={handleOtpChange}
              onComplete={handleOtpComplete}
              error={error}
              length={6}
            />

            <div className="flex flex-col space-y-4">
              <button
                onClick={() => handleOtpSubmit(otp)}
                disabled={loading || otp.length !== 6}
                className="w-full flex justify-center items-center py-3 px-4 border border-transparent text-base font-medium rounded-lg text-white bg-kirana-green hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-kirana-green disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 shadow-lg"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                ) : (
                  'Verify OTP'
                )}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={countdown > 0}
                  className="flex items-center justify-center space-x-2 text-sm text-kirana-green hover:text-green-700 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>
                    {countdown > 0 ? `Resend OTP in ${countdown}s` : 'Resend OTP'}
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setStep('phone')}
                className="text-sm text-gray-600 hover:text-gray-800 transition-colors"
              >
                ← Change phone number
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginPage;