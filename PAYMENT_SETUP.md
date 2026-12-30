# Nail Glam — Razorpay payment setup

Online payment code is ready. It stays disabled on the checkout page until
the keys below are added, so Cash on Delivery keeps working meanwhile.

## 1. Create a Razorpay account
- Sign up at https://razorpay.com with the store owner's details.
- In the dashboard, switch to **Test Mode** and copy the test
  **Key Id** and **Key Secret** (Settings → API Keys).
- Never share the Key Secret in chat, code, or GitHub.

## 2. Add keys in Vercel
Project → Settings → Environment Variables, add for Production (and Preview):

- `RAZORPAY_KEY_ID` = test key id (starts with `rzp_test_`)
- `RAZORPAY_KEY_SECRET` = test key secret

Then redeploy. The checkout page will automatically enable
"Pay Online (UPI / Cards / NetBanking)".

## 3. Test in test mode
- Place an order choosing Pay Online.
- Use Razorpay test UPI `success@razorpay` or test card `4111 1111 1111 1111`,
  any future expiry and CVV.
- Confirm the order appears on the Orders page with payment status Paid.

## 4. Go live
- Complete Razorpay KYC/activation (business/personal details, bank account,
  and the policy pages Razorpay asks for: shipping, returns/refund, privacy,
  terms, contact).
- Generate **live** keys (`rzp_live_...`), replace the two Vercel env vars,
  redeploy, and do one small real payment to confirm.

## How it works
- `api/create-order.js` computes the amount from `products-data.js` on the
  server and creates the Razorpay order. Browser-sent prices are ignored.
- `api/verify-payment.js` verifies the payment signature with the secret key
  before the order is saved as paid.
- `api/payment-config.js` only exposes whether online payment is configured
  and the public key id.
