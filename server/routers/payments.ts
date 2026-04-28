import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import {
  getUserSubscription,
  createOrUpdateSubscription,
  createPayment,
  updatePaymentStatus,
  getPaymentHistory,
  getTodayGenerationCount,
  incrementGenerationCount,
  getGenerationLimitForTier,
} from "../db-payments";
import { TRPCError } from "@trpc/server";

export const paymentsRouter = router({
  // Get user's current subscription
  getSubscription: protectedProcedure.query(async ({ ctx }) => {
    const subscription = await getUserSubscription(ctx.user.id);
    if (!subscription) {
      // Create default free subscription
      return await createOrUpdateSubscription({
        userId: ctx.user.id,
        tier: "free",
        status: "active",
      });
    }
    return subscription;
  }),

  // Check if user can generate (based on daily limit)
  canGenerate: protectedProcedure.query(async ({ ctx }) => {
    const subscription = await getUserSubscription(ctx.user.id);
    const tier = subscription?.tier || "free";
    const limit = await getGenerationLimitForTier(tier as "free" | "pro" | "premium");
    const count = await getTodayGenerationCount(ctx.user.id);

    return {
      canGenerate: count < limit,
      currentCount: count,
      limit,
      tier,
    };
  }),

  // Record a generation and check limits
  recordGeneration: protectedProcedure.mutation(async ({ ctx }) => {
    const subscription = await getUserSubscription(ctx.user.id);
    const tier = subscription?.tier || "free";
    const limit = await getGenerationLimitForTier(tier as "free" | "pro" | "premium");
    const count = await getTodayGenerationCount(ctx.user.id);

    if (count >= limit) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: `Daily generation limit reached (${limit}). Upgrade to generate more.`,
      });
    }

    await incrementGenerationCount(ctx.user.id);
    return { success: true };
  }),

  // Get payment history
  getPaymentHistory: protectedProcedure
    .input(z.object({ limit: z.number().default(10) }))
    .query(async ({ ctx, input }) => {
      return await getPaymentHistory(ctx.user.id, input.limit);
    }),

  // Create Stripe checkout session
  createStripeCheckout: protectedProcedure
    .input(
      z.object({
        tier: z.enum(["pro", "premium"]),
        billingPeriod: z.enum(["monthly", "annual"]).default("monthly"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Placeholder: In production, this would create a Stripe Checkout Session
      // For now, return a placeholder response
      const prices: Record<string, Record<string, number>> = {
        pro: { monthly: 499, annual: 4990 },
        premium: { monthly: 999, annual: 9990 },
      };

      const amount = prices[input.tier][input.billingPeriod];

      // Create payment record
      await createPayment({
        userId: ctx.user.id,
        amount,
        currency: "USD",
        method: "stripe",
        status: "pending",
        description: `${input.tier} subscription - ${input.billingPeriod}`,
        metadata: {
          tier: input.tier,
          billingPeriod: input.billingPeriod,
        },
      });

      return {
        checkoutUrl: `https://stripe.example.com/checkout?tier=${input.tier}&period=${input.billingPeriod}`,
        sessionId: `sess_${Date.now()}`,
      };
    }),

  // Create PayPal checkout
  createPayPalCheckout: protectedProcedure
    .input(
      z.object({
        tier: z.enum(["pro", "premium"]),
        billingPeriod: z.enum(["monthly", "annual"]).default("monthly"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const prices: Record<string, Record<string, number>> = {
        pro: { monthly: 499, annual: 4990 },
        premium: { monthly: 999, annual: 9990 },
      };

      const amount = prices[input.tier][input.billingPeriod];

      await createPayment({
        userId: ctx.user.id,
        amount,
        currency: "USD",
        method: "paypal",
        status: "pending",
        description: `${input.tier} subscription - ${input.billingPeriod}`,
        metadata: {
          tier: input.tier,
          billingPeriod: input.billingPeriod,
        },
      });

      return {
        checkoutUrl: `https://paypal.example.com/checkout?tier=${input.tier}&period=${input.billingPeriod}`,
        transactionId: `txn_${Date.now()}`,
      };
    }),

  // Create M-Pesa checkout
  createMPesaCheckout: protectedProcedure
    .input(
      z.object({
        tier: z.enum(["pro", "premium"]),
        phoneNumber: z.string().regex(/^\+?254\d{9}$/),
        billingPeriod: z.enum(["monthly", "annual"]).default("monthly"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const prices: Record<string, Record<string, number>> = {
        pro: { monthly: 499, annual: 4990 },
        premium: { monthly: 999, annual: 9990 },
      };

      const amount = prices[input.tier][input.billingPeriod];

      await createPayment({
        userId: ctx.user.id,
        amount,
        currency: "KES",
        method: "mpesa",
        status: "pending",
        description: `${input.tier} subscription - ${input.billingPeriod}`,
        metadata: {
          tier: input.tier,
          billingPeriod: input.billingPeriod,
          phoneNumber: input.phoneNumber,
        },
      });

      return {
        checkoutUrl: `https://mpesa.example.com/checkout?tier=${input.tier}&phone=${input.phoneNumber}`,
        transactionId: `mpesa_${Date.now()}`,
      };
    }),

  // Upgrade subscription
  upgradeSubscription: protectedProcedure
    .input(z.object({ tier: z.enum(["pro", "premium"]) }))
    .mutation(async ({ ctx, input }) => {
      const subscription = await createOrUpdateSubscription({
        userId: ctx.user.id,
        tier: input.tier,
        status: "active",
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      });

      return subscription;
    }),

  // Cancel subscription
  cancelSubscription: protectedProcedure.mutation(async ({ ctx }) => {
    const subscription = await createOrUpdateSubscription({
      userId: ctx.user.id,
      tier: "free",
      status: "canceled",
      canceledAt: new Date(),
    });

    return subscription;
  }),

  // Get tier pricing
  getPricing: publicProcedure.query(() => {
    return {
      tiers: [
        {
          id: "free",
          name: "Free",
          description: "Get started with basic features",
          price: 0,
          period: "forever",
          limits: {
            generationsPerDay: 2,
            quality: "standard",
            scenes: ["packedStadium", "trainingGround"],
            customJersey: false,
          },
          features: [
            "2 generations per day",
            "Standard quality",
            "Basic scenes",
            "Community support",
          ],
        },
        {
          id: "pro",
          name: "Pro",
          description: "For serious players",
          price: 499,
          period: "month",
          limits: {
            generationsPerDay: 20,
            quality: "hd",
            scenes: ["packedStadium", "trainingGround", "nightMatch"],
            customJersey: false,
          },
          features: [
            "20 generations per day",
            "HD quality (1080p)",
            "All standard scenes",
            "Priority generation",
            "Email support",
          ],
        },
        {
          id: "premium",
          name: "Premium",
          description: "Unlimited creativity",
          price: 999,
          period: "month",
          limits: {
            generationsPerDay: 999999,
            quality: "4k",
            scenes: ["packedStadium", "trainingGround", "nightMatch", "worldCupFinal", "championsLeague"],
            customJersey: true,
          },
          features: [
            "Unlimited generations",
            "4K quality",
            "All scenes including exclusive",
            "Custom jersey with name/number",
            "Priority queue",
            "24/7 priority support",
          ],
        },
      ],
    };
  }),
});
