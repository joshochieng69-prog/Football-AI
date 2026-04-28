import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, X } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function Pricing() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [selectedTier, setSelectedTier] = useState<"pro" | "premium" | null>(null);
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "annual">("monthly");

  const pricingQuery = trpc.payments.getPricing.useQuery();
  const subscriptionQuery = trpc.payments.getSubscription.useQuery();
  const stripeCheckoutMutation = trpc.payments.createStripeCheckout.useMutation();
  const paypalCheckoutMutation = trpc.payments.createPayPalCheckout.useMutation();

  const pricing = pricingQuery.data;
  const currentSubscription = subscriptionQuery.data;

  const handleUpgrade = async (tier: "pro" | "premium", method: "stripe" | "paypal" | "mpesa") => {
    if (!user) {
      setLocation("/");
      return;
    }

    try {
      if (method === "stripe") {
        const result = await stripeCheckoutMutation.mutateAsync({
          tier,
          billingPeriod,
        });
        window.open(result.checkoutUrl, "_blank");
        toast.success("Redirecting to Stripe checkout...");
      } else if (method === "paypal") {
        const result = await paypalCheckoutMutation.mutateAsync({
          tier,
          billingPeriod,
        });
        window.open(result.checkoutUrl, "_blank");
        toast.success("Redirecting to PayPal checkout...");
      }
    } catch (error) {
      toast.error("Failed to initiate checkout. Please try again.");
      console.error(error);
    }
  };

  if (!pricing) {
    return <div className="text-center py-20">Loading pricing...</div>;
  }

  const tiers = pricing.tiers;

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Choose Your Plan</h1>
          <p className="text-xl text-muted-foreground mb-8">
            Generate unlimited football moments with the perfect plan for you
          </p>

          {/* Billing Toggle */}
          <div className="flex justify-center gap-4 mb-8">
            <button
              onClick={() => setBillingPeriod("monthly")}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                billingPeriod === "monthly"
                  ? "bg-accent text-accent-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingPeriod("annual")}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                billingPeriod === "annual"
                  ? "bg-accent text-accent-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              Annual (Save 17%)
            </button>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {tiers.map((tier) => (
            <div
              key={tier.id}
              className={`rounded-xl border-2 transition-all duration-300 ${
                tier.id === "premium"
                  ? "border-accent bg-muted/50 md:scale-105 shadow-2xl"
                  : "border-border bg-card hover:border-accent/50"
              }`}
            >
              {tier.id === "premium" && (
                <div className="bg-accent text-accent-foreground py-2 px-4 text-center font-bold text-sm">
                  MOST POPULAR
                </div>
              )}

              <div className="p-8">
                <h3 className="text-2xl font-bold mb-2">{tier.name}</h3>
                <p className="text-muted-foreground mb-6">{tier.description}</p>

                {/* Price */}
                <div className="mb-6">
                  {tier.price === 0 ? (
                    <div className="text-4xl font-bold">Free</div>
                  ) : (
                    <>
                      <div className="text-4xl font-bold">
                        ${(tier.price / 100).toFixed(2)}
                      </div>
                      <div className="text-muted-foreground">per {tier.period}</div>
                    </>
                  )}
                </div>

                {/* CTA Button */}
                {tier.id === "free" ? (
                  <Button
                    variant="outline"
                    className="w-full mb-8"
                    onClick={() => setLocation("/app")}
                  >
                    Get Started
                  </Button>
                ) : (
                  <div className="space-y-2 mb-8">
                    <Button
                      className="w-full"
                      onClick={() => handleUpgrade(tier.id as "pro" | "premium", "stripe")}
                      disabled={stripeCheckoutMutation.isPending}
                    >
                      {currentSubscription?.tier === tier.id ? "Current Plan" : "Upgrade with Card"}
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => handleUpgrade(tier.id as "pro" | "premium", "paypal")}
                      disabled={paypalCheckoutMutation.isPending}
                    >
                      Upgrade with PayPal
                    </Button>
                  </div>
                )}

                {/* Features */}
                <div className="space-y-3">
                  {tier.features.map((feature, idx) => (
                    <div key={idx} className="flex gap-3">
                      <Check className="w-5 h-5 text-accent flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Feature Comparison Table */}
        <div className="bg-card border border-border rounded-xl p-8 overflow-x-auto">
          <h2 className="text-2xl font-bold mb-6">Feature Comparison</h2>

          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-4 px-4 font-bold">Feature</th>
                {tiers.map((tier) => (
                  <th key={tier.id} className="text-center py-4 px-4 font-bold">
                    {tier.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border">
                <td className="py-4 px-4">Generations per day</td>
                {tiers.map((tier) => (
                  <td key={tier.id} className="text-center py-4 px-4">
                    {tier.limits.generationsPerDay === 999999 ? "Unlimited" : tier.limits.generationsPerDay}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-border">
                <td className="py-4 px-4">Image Quality</td>
                {tiers.map((tier) => (
                  <td key={tier.id} className="text-center py-4 px-4 font-medium">
                    {tier.limits.quality.toUpperCase()}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-border">
                <td className="py-4 px-4">Available Scenes</td>
                {tiers.map((tier) => (
                  <td key={tier.id} className="text-center py-4 px-4">
                    {tier.limits.scenes.length} scenes
                  </td>
                ))}
              </tr>
              <tr className="border-b border-border">
                <td className="py-4 px-4">Custom Jersey</td>
                {tiers.map((tier) => (
                  <td key={tier.id} className="text-center py-4 px-4">
                    {tier.limits.customJersey ? (
                      <Check className="w-5 h-5 text-accent mx-auto" />
                    ) : (
                      <X className="w-5 h-5 text-muted-foreground mx-auto" />
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 px-4">Priority Support</td>
                {tiers.map((tier) => (
                  <td key={tier.id} className="text-center py-4 px-4">
                    {tier.id !== "free" ? (
                      <Check className="w-5 h-5 text-accent mx-auto" />
                    ) : (
                      <X className="w-5 h-5 text-muted-foreground mx-auto" />
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {/* FAQ Section */}
        <div className="mt-16 text-center">
          <h2 className="text-2xl font-bold mb-8">Frequently Asked Questions</h2>
          <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
            <div className="text-left">
              <h3 className="font-bold mb-2">Can I change my plan?</h3>
              <p className="text-muted-foreground text-sm">
                Yes! You can upgrade or downgrade your plan anytime from your account settings.
              </p>
            </div>
            <div className="text-left">
              <h3 className="font-bold mb-2">Is there a free trial?</h3>
              <p className="text-muted-foreground text-sm">
                Yes! Start with our Free tier and get 2 generations per day to try it out.
              </p>
            </div>
            <div className="text-left">
              <h3 className="font-bold mb-2">What payment methods do you accept?</h3>
              <p className="text-muted-foreground text-sm">
                We accept Stripe (cards), PayPal, and M-Pesa for maximum flexibility.
              </p>
            </div>
            <div className="text-left">
              <h3 className="font-bold mb-2">Can I cancel anytime?</h3>
              <p className="text-muted-foreground text-sm">
                Absolutely! Cancel your subscription anytime with no questions asked.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
