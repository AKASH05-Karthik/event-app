# Razorpay Payment Integration Setup Guide

## Overview
This guide will help you set up Razorpay payment gateway integration for your Event Management App.

## Prerequisites
- Razorpay account (Sign up at https://razorpay.com/)
- React Native development environment
- Expo CLI

## Step 1: Create Razorpay Account

1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com/signup)
2. Sign up for a new account
3. Complete the KYC verification (required for live payments)
4. Navigate to Settings → API Keys

## Step 2: Get API Keys

### Test Mode (Development)
1. In Razorpay Dashboard, go to **Settings** → **API Keys**
2. Under **Test Mode**, click **Generate Test Key**
3. Copy the **Key ID** (starts with `rzp_test_`)
4. Copy the **Key Secret** (keep this secure!)

### Live Mode (Production)
1. Complete KYC verification
2. In Razorpay Dashboard, switch to **Live Mode**
3. Generate Live API Keys
4. Copy the **Key ID** (starts with `rzp_live_`)
5. Copy the **Key Secret** (keep this secure!)

## Step 3: Configure Your App

1. Open `src/config/razorpay.config.js`
2. Replace the placeholder keys with your actual keys:

```javascript
export const RAZORPAY_CONFIG = {
  // Test Mode Keys
  TEST_KEY_ID: 'rzp_test_YOUR_ACTUAL_KEY_ID', // Replace this
  TEST_KEY_SECRET: 'YOUR_TEST_KEY_SECRET', // Replace this (backend only)
  
  // Live Mode Keys
  LIVE_KEY_ID: 'rzp_live_YOUR_ACTUAL_KEY_ID', // Replace this
  LIVE_KEY_SECRET: 'YOUR_LIVE_KEY_SECRET', // Replace this (backend only)
  
  // Set to false for testing, true for production
  IS_PRODUCTION: false,
};
```

## Step 4: Install Dependencies

The package has already been installed. If you need to reinstall:

```bash
npm install react-native-razorpay
```

## Step 5: Platform-Specific Setup

### For Android

1. No additional setup required for Expo projects

### For iOS

1. If using bare React Native, run:
```bash
cd ios && pod install && cd ..
```

## Step 6: Test the Integration

### Test Mode
1. Set `IS_PRODUCTION: false` in `razorpay.config.js`
2. Run your app
3. Navigate to Payment Screen
4. Select "Razorpay" payment method
5. Click "Pay" button

### Test Cards (Test Mode Only)
Use these test card details:

**Successful Payment:**
- Card Number: `4111 1111 1111 1111`
- CVV: Any 3 digits
- Expiry: Any future date

**Failed Payment:**
- Card Number: `4000 0000 0000 0002`
- CVV: Any 3 digits
- Expiry: Any future date

**UPI Test:**
- UPI ID: `success@razorpay`

## Step 7: Features Implemented

✅ **Multiple Payment Methods:**
- Credit/Debit Cards
- UPI (Google Pay, PhonePe, Paytm, etc.)
- Net Banking
- Wallets (Paytm, PhonePe, etc.)

✅ **Security:**
- PCI DSS compliant
- Encrypted transactions
- Secure payment gateway

✅ **User Experience:**
- Pre-filled user details
- Real-time payment status
- Automatic booking confirmation
- Receipt generation

## Step 8: Go Live

When ready for production:

1. Complete Razorpay KYC verification
2. Get your Live API Keys
3. Update `razorpay.config.js`:
   ```javascript
   IS_PRODUCTION: true
   ```
4. Test thoroughly with small amounts
5. Deploy your app

## Important Security Notes

⚠️ **NEVER commit your API secrets to version control**
⚠️ **Key Secret should ONLY be used on backend/server**
⚠️ **Only Key ID is used in the mobile app**

## Webhook Setup (Optional - For Backend)

For production apps, set up webhooks to verify payments:

1. Go to Razorpay Dashboard → Settings → Webhooks
2. Add your backend URL
3. Select events: `payment.captured`, `payment.failed`
4. Save the webhook secret
5. Verify payment signatures on your backend

## Payment Flow

```
User selects items → 
Clicks Pay → 
Razorpay checkout opens → 
User completes payment → 
Payment success/failure → 
Booking confirmed/cancelled → 
Receipt generated
```

## Troubleshooting

### Issue: "Invalid API Key"
- **Solution:** Check if you've replaced the placeholder key with your actual Razorpay Key ID

### Issue: Payment not processing
- **Solution:** Ensure you're in Test Mode and using test credentials

### Issue: "Module not found: react-native-razorpay"
- **Solution:** Run `npm install react-native-razorpay` and restart Metro bundler

### Issue: Payment succeeds but booking fails
- **Solution:** Check AsyncStorage permissions and console logs

## Support

- **Razorpay Documentation:** https://razorpay.com/docs/
- **Razorpay Support:** https://razorpay.com/support/
- **API Reference:** https://razorpay.com/docs/api/

## Testing Checklist

- [ ] Test successful card payment
- [ ] Test failed card payment
- [ ] Test UPI payment
- [ ] Test payment cancellation
- [ ] Verify booking creation
- [ ] Verify receipt generation
- [ ] Test in both light and dark mode
- [ ] Test with different amounts
- [ ] Verify admin notifications

## Next Steps

1. Set up backend server for payment verification
2. Implement webhook handlers
3. Add payment analytics
4. Set up refund functionality
5. Add payment history

---

**Note:** This integration uses Razorpay Standard Checkout which is the easiest to implement. For advanced features, consider implementing Razorpay Custom Checkout or using Razorpay Route for marketplace features.
