# Razorpay checkout lab

A small learning demo showing the server side of Razorpay Checkout: create an order, open Checkout in the browser, verify the returned signature, and process webhook events.

## Run it

1. Start MongoDB locally.
2. Copy `.env.example` to `.env` and add your Razorpay **test mode** key ID and key secret from the Razorpay dashboard.
3. Run `npm install`, then `npm run dev` from this directory.
4. Open `http://localhost:5000`.

The demo charges a fixed ₹1,000 (100,000 paise). Its middleware creates and uses one demo user; replace it with real authentication before using this pattern in an application. The server does not trust an amount sent by the browser.

## Flow

1. `public/app.js` asks `/api/payments/create-order` for an order.
2. `src/services/payment.service.js` saves an internal order and creates its Razorpay order.
3. Razorpay Checkout collects the test payment and returns its order, payment, and signature fields.
4. `/api/payments/verify` checks the signature with the key secret and fetches payment status from Razorpay.
5. `/api/webhooks/razorpay` validates the raw request body with the separate webhook secret and records event IDs to ignore duplicate deliveries.

To receive webhooks locally, expose port 5000 with a tunnel and configure its `/api/webhooks/razorpay` URL in the Razorpay dashboard. Use the same webhook secret in the dashboard and `.env`. Never put either secret in frontend code.
