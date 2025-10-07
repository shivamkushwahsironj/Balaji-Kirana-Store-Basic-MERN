// src/components/checkout/CheckoutProgress.jsx
import React from 'react';
import { Check } from 'lucide-react';

const CheckoutProgress = ({ currentStep }) => {
  const steps = [
    { number: 1, label: 'Address', description: 'Delivery Details' },
    { number: 2, label: 'Payment', description: 'Payment Method' },
    { number: 3, label: 'Review', description: 'Order Review' }
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <div key={step.number} className="flex items-center flex-1">
            <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
              currentStep >= step.number
                ? 'bg-kirana-green border-kirana-green text-white'
                : 'border-gray-300 bg-white text-gray-400'
            }`}>
              {currentStep > step.number ? (
                <Check className="w-5 h-5" />
              ) : (
                <span className="font-semibold">{step.number}</span>
              )}
            </div>

            <div className="ml-3 flex-1">
              <p className={`text-sm font-medium ${
                currentStep >= step.number ? 'text-kirana-green' : 'text-gray-500'
              }`}>
                {step.label}
              </p>
              <p className="text-xs text-gray-500">{step.description}</p>
            </div>

            {index < steps.length - 1 && (
              <div className={`flex-1 h-0.5 mx-4 ${
                currentStep > step.number ? 'bg-kirana-green' : 'bg-gray-300'
              }`} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CheckoutProgress;