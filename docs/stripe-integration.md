# Stripe Integration Guide

This document explains how to set up Stripe integration for course purchases in the LawLevelUp platform.

## Prerequisites

1. A Stripe account (create one at [stripe.com](https://stripe.com) if you don't have one)
2. Access to your application's environment variables

## Environment Variables

Add the following environment variables to your `.env.local` file:

```
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=whsec_your_stripe_webhook_secret

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000  # Change this in production

# Cron Job Security (optional)
CRON_API_KEY=your_secure_random_string
```

## Setting Up Stripe

1. **Get API Keys**:
   - Go to the [Stripe Dashboard](https://dashboard.stripe.com/apikeys)
   - Copy your publishable key and secret key
   - Add them to your environment variables

2. **Configure Webhook**:
   - Go to the [Stripe Webhooks Dashboard](https://dashboard.stripe.com/webhooks)
   - Create a new webhook endpoint
   - Set the endpoint URL to `https://your-domain.com/api/webhook/stripe`
   - Select the following events:
     - `payment_intent.succeeded`
     - `payment_intent.payment_failed`
     - `checkout.session.expired`
   - Get the signing secret and add it to your environment variables as `STRIPE_WEBHOOK_SECRET`

3. **For Local Development**:
   - Install the [Stripe CLI](https://stripe.com/docs/stripe-cli)
   - Run `stripe login` to authenticate
   - Run `stripe listen --forward-to localhost:3000/api/webhook/stripe` to forward webhook events to your local server

## Setting Up Automatic Cleanup

To prevent accumulation of pending and failed purchases, we've implemented an automatic cleanup system.

### Option 1: Using a Cron Job Service

1. **Set up a cron job** using a service like [Cron-job.org](https://cron-job.org), [EasyCron](https://www.easycron.com), or [GitHub Actions](https://docs.github.com/en/actions/reference/events-that-trigger-workflows#schedule).

2. **Configure the cron job** to call your cleanup endpoint:
   ```
   GET https://your-domain.com/api/cron/cleanup-purchases
   ```

3. **Add authorization** by setting the `Authorization` header:
   ```
   Authorization: Bearer your_secure_random_string
   ```
   (This should match the `CRON_API_KEY` environment variable)

4. **Schedule the cron job** to run every hour or at your preferred frequency.

### Option 2: Using Vercel Cron Jobs

If you're hosting on Vercel, you can use [Vercel Cron Jobs](https://vercel.com/docs/cron-jobs):

1. Create a `vercel.json` file in your project root:
   ```json
   {
     "crons": [
       {
         "path": "/api/cron/cleanup-purchases",
         "schedule": "0 * * * *"
       }
     ]
   }
   ```

2. Deploy your application to Vercel.

## Testing the Integration

1. **Test the purchase flow**:
   - Go to a course page
   - Click the "Enroll Now" button
   - You should be redirected to the Stripe checkout page
   - Use Stripe's test card numbers (e.g., `4242 4242 4242 4242`) to test payments

2. **Test webhook handling**:
   - Use the Stripe CLI to send test webhook events:
     ```
     stripe trigger payment_intent.succeeded
     ```

3. **Test cleanup**:
   - Manually trigger the cleanup endpoint:
     ```
     curl https://your-domain.com/api/cron/cleanup-purchases
     ```

## Troubleshooting

1. **Webhook errors**:
   - Check that your webhook secret is correct
   - Verify that your webhook endpoint is accessible from the internet
   - Check your server logs for detailed error messages

2. **Payment issues**:
   - Verify that your Stripe API keys are correct
   - Check that your product and price configurations are set up correctly
   - Use Stripe's test mode for development and testing

3. **Cleanup issues**:
   - Verify that your cron job is running correctly
   - Check your server logs for error messages
   - Manually trigger the cleanup endpoint to verify it works 