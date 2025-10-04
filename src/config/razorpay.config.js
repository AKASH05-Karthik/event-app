// Razorpay Configuration
// Get your API keys from: https://dashboard.razorpay.com/app/keys

export const RAZORPAY_CONFIG = {
  // Test Mode Keys (for development)
  TEST_KEY_ID: 'rzp_test_RJ8Bz6OxwnZehD', // Your test key
  TEST_KEY_SECRET: 'FIXum0pW3bqEilzHyA3gHbUM', // Your test secret (keep secure, use only on backend)
  
  // Live Mode Keys (for production)
  LIVE_KEY_ID: 'rzp_live_YOUR_KEY_ID', // Replace with your live key
  LIVE_KEY_SECRET: 'YOUR_LIVE_KEY_SECRET', // Replace with your live secret (keep secure, use only on backend)
  
  // Current Mode
  IS_PRODUCTION: false, // Set to true when going live
};

// Get the current key based on mode
export const getRazorpayKey = () => {
  return RAZORPAY_CONFIG.IS_PRODUCTION 
    ? RAZORPAY_CONFIG.LIVE_KEY_ID 
    : RAZORPAY_CONFIG.TEST_KEY_ID;
};

// Payment options template
export const getPaymentOptions = (amount, description, userDetails, eventDetails) => {
  return {
    description: description || 'Event Booking Payment',
    image: 'https://i.imgur.com/3g7nmJC.png', // Replace with your app logo URL
    currency: 'INR',
    key: getRazorpayKey(),
    amount: amount * 100, // Convert to paise
    name: 'Event Management System',
    prefill: {
      email: userDetails.email || '',
      contact: userDetails.phone || '9999999999',
      name: userDetails.name || '',
    },
    theme: { 
      color: '#10B981',
      backdrop_color: '#000000'
    },
    modal: {
      ondismiss: () => {
        console.log('Razorpay checkout dismissed');
      }
    },
    notes: {
      event_id: eventDetails?.id || '',
      event_title: eventDetails?.title || '',
      user_id: userDetails?.id || '',
    }
  };
};
