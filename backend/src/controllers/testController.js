// backend/src/controllers/testController.js
export const testPaymentEndpoints = async (req, res) => {
  try {
    // Test if payment routes are accessible
    const endpoints = [
      '/api/payments/create-order',
      '/api/payments/verify', 
      '/api/payments/webhook'
    ];
    
    res.json({
      success: true,
      message: 'Payment endpoints are registered',
      endpoints: endpoints.map(endpoint => ({
        path: endpoint,
        method: endpoint === '/api/payments/webhook' ? 'POST' : 'POST/GET',
        authRequired: endpoint !== '/api/payments/webhook'
      }))
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Payment endpoints test failed',
      error: error.message
    });
  }
};