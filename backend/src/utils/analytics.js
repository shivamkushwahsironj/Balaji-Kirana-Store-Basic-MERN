// backend/utils/analytics.js - PAYMENT ANALYTICS
export const trackPaymentEvent = (event, data) => {
  const events = {
    payment_initiated: 'Payment Process Started',
    payment_success: 'Payment Successful', 
    payment_failed: 'Payment Failed',
    payment_cancelled: 'Payment Cancelled',
    refund_initiated: 'Refund Started',
    refund_completed: 'Refund Completed'
  };

  console.log(`📊 Analytics: ${events[event]}`, {
    ...data,
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });

  // Future: Integrate with Google Analytics, Mixpanel, etc.
};

export const calculateConversionRate = (successfulPayments, totalAttempts) => {
  return totalAttempts > 0 ? (successfulPayments / totalAttempts) * 100 : 0;
};

export const generatePaymentReport = (orders) => {
  const report = {
    totalOrders: orders.length,
    successfulPayments: orders.filter(o => o.payment.status === 'completed').length,
    failedPayments: orders.filter(o => o.payment.status === 'failed').length,
    totalRevenue: orders.reduce((sum, order) => sum + order.summary.grandTotal, 0),
    paymentMethodDistribution: {},
    hourlyDistribution: {}
  };

  orders.forEach(order => {
    // Payment method distribution
    const method = order.payment.method;
    report.paymentMethodDistribution[method] = (report.paymentMethodDistribution[method] || 0) + 1;

    // Hourly distribution
    const hour = new Date(order.createdAt).getHours();
    report.hourlyDistribution[hour] = (report.hourlyDistribution[hour] || 0) + 1;
  });

  return report;
};