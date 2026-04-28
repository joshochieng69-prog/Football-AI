# SoccerStar AI - Monetization Implementation TODO

## Phase 1: Architecture Planning
- [ ] Define subscription tiers (Free, Pro, Premium)
- [ ] Plan database schema for subscriptions, payments, usage tracking
- [ ] Design paywall flow and feature locking strategy
- [ ] Document tier features and limits

## Phase 2: Stripe Integration Setup
- [ ] Add Stripe npm package
- [ ] Configure Stripe environment variables (publishable key, secret key)
- [ ] Set up Stripe webhook handlers
- [ ] Create Stripe product and price objects

## Phase 3: Database Schema Updates
- [ ] Add subscriptions table (user_id, tier, start_date, end_date, status)
- [ ] Add payments table (user_id, amount, method, status, timestamp)
- [ ] Add generation_usage table (user_id, date, count)
- [ ] Add features_locked table (user_id, feature, locked_until)
- [ ] Run migrations

## Phase 4: Backend Procedures
- [ ] Create createCheckoutSession procedure (Stripe)
- [ ] Create verifyPayment procedure
- [ ] Create getUserSubscription procedure
- [ ] Create checkGenerationLimit procedure
- [ ] Create cancelSubscription procedure
- [ ] Create getPaymentHistory procedure
- [ ] Create trackGeneration procedure (increment daily count)

## Phase 5: Pricing Page
- [ ] Design pricing page layout with tier cards
- [ ] Display features per tier with checkmarks/X marks
- [ ] Add CTA buttons for each tier
- [ ] Show monthly/annual toggle (optional)
- [ ] Make pricing page responsive

## Phase 6: Stripe Payment Component
- [ ] Build payment method selector (card, PayPal, M-Pesa)
- [ ] Integrate Stripe Elements for card form
- [ ] Add card validation and error handling
- [ ] Create payment confirmation flow
- [ ] Handle Stripe errors gracefully

## Phase 7: PayPal & M-Pesa Components
- [ ] Add PayPal SDK integration
- [ ] Build PayPal button component
- [ ] Add M-Pesa phone number input
- [ ] Implement M-Pesa payment flow (Daraja API)
- [ ] Handle payment confirmations

## Phase 8: Paywall Modal
- [ ] Build paywall modal component
- [ ] Show when generation limit reached
- [ ] Display upgrade options with pricing
- [ ] Add "Upgrade Now" and "Continue with Free" buttons
- [ ] Track paywall impressions

## Phase 9: Subscription Dashboard
- [ ] Create subscription management page
- [ ] Display current plan and renewal date
- [ ] Show generation usage (X of Y per day)
- [ ] Add upgrade/downgrade buttons
- [ ] Show payment history
- [ ] Add cancel subscription option

## Phase 10: Feature Locking
- [ ] Lock premium scenes (World Cup Final, Champions League) for free tier
- [ ] Lock HD/4K quality options behind Pro/Premium
- [ ] Lock custom jersey feature behind Premium
- [ ] Add "PRO" badges on locked features
- [ ] Show unlock prompts when user tries locked features

## Phase 11: Payment Confirmations
- [ ] Build success screen after payment
- [ ] Show receipt/confirmation details
- [ ] Add download receipt option
- [ ] Implement failure screen with retry option
- [ ] Send confirmation emails (or toast notifications)

## Phase 12: Integration & Testing
- [ ] Integrate paywall into generation workflow
- [ ] Test free tier limit enforcement
- [ ] Test upgrade flow (all payment methods)
- [ ] Test subscription management
- [ ] Test feature locking
- [ ] End-to-end testing of payment flows

## Phase 13: Deployment
- [ ] Final testing on staging
- [ ] Deploy to production
- [ ] Verify Stripe webhooks working
- [ ] Monitor payment processing
- [ ] Test with real payment methods (sandbox first)
