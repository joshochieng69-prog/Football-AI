import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { Crown, Zap, AlertCircle } from "lucide-react";

export default function Account() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const subscriptionQuery = trpc.payments.getSubscription.useQuery();
  const canGenerateQuery = trpc.payments.canGenerate.useQuery();
  const paymentHistoryQuery = trpc.payments.getPaymentHistory.useQuery({ limit: 5 });
  const cancelSubscriptionMutation = trpc.payments.cancelSubscription.useMutation();

  const subscription = subscriptionQuery.data;
  const canGenerate = canGenerateQuery.data;
  const paymentHistory = paymentHistoryQuery.data;

  const handleCancelSubscription = async () => {
    if (!confirm("Are you sure you want to cancel your subscription?")) return;

    try {
      await cancelSubscriptionMutation.mutateAsync();
      toast.success("Subscription canceled. You'll remain on the Free plan.");
      subscriptionQuery.refetch();
    } catch (error) {
      toast.error("Failed to cancel subscription.");
    }
  };

  const getTierIcon = (tier: string) => {
    if (tier === "premium") return <Crown className="w-5 h-5 text-yellow-500" />;
    if (tier === "pro") return <Zap className="w-5 h-5 text-blue-500" />;
    return null;
  };

  const getTierColor = (tier: string) => {
    if (tier === "premium") return "bg-yellow-500/10 border-yellow-500/20";
    if (tier === "pro") return "bg-blue-500/10 border-blue-500/20";
    return "bg-muted border-border";
  };

  if (!user) {
    return <div className="text-center py-20">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Account Settings</h1>

        {/* Current Plan */}
        {subscription && (
          <Card className={`mb-8 border-2 ${getTierColor(subscription.tier)}`}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getTierIcon(subscription.tier)}
                  <div>
                    <CardTitle className="capitalize">{subscription.tier} Plan</CardTitle>
                    <CardDescription>
                      {subscription.status === "active" ? "Active subscription" : "Subscription inactive"}
                    </CardDescription>
                  </div>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setLocation("/pricing")}
                  className="capitalize"
                >
                  {subscription.tier === "free" ? "Upgrade" : "Change Plan"}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Plan Status</p>
                  <p className="font-bold capitalize">{subscription.status}</p>
                </div>
                {subscription.currentPeriodEnd && (
                  <div>
                    <p className="text-sm text-muted-foreground">Renewal Date</p>
                    <p className="font-bold">
                      {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-muted-foreground">Member Since</p>
                  <p className="font-bold">
                    {new Date(subscription.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {subscription.tier !== "free" && (
                <div className="mt-4 pt-4 border-t border-border">
                  <Button
                    variant="destructive"
                    onClick={handleCancelSubscription}
                    disabled={cancelSubscriptionMutation.isPending}
                  >
                    Cancel Subscription
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Usage Stats */}
        {canGenerate && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Today's Usage</CardTitle>
              <CardDescription>Generations used today</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium">Generations</span>
                    <span className="text-sm text-muted-foreground">
                      {canGenerate.currentCount} of {canGenerate.limit}
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-accent h-2 rounded-full transition-all"
                      style={{
                        width: `${Math.min((canGenerate.currentCount / canGenerate.limit) * 100, 100)}%`,
                      }}
                    />
                  </div>
                </div>

                {!canGenerate.canGenerate && (
                  <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4 flex gap-3">
                    <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-yellow-900">Daily limit reached</p>
                      <p className="text-sm text-yellow-800">
                        Upgrade your plan to generate more images today.
                      </p>
                      <Button
                        size="sm"
                        variant="outline"
                        className="mt-2"
                        onClick={() => setLocation("/pricing")}
                      >
                        View Plans
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Payment History */}
        {paymentHistory && paymentHistory.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Payment History</CardTitle>
              <CardDescription>Your recent transactions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {paymentHistory.map((payment) => (
                  <div
                    key={payment.id}
                    className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div>
                      <p className="font-medium">{payment.description}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(payment.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">${(payment.amount / 100).toFixed(2)}</p>
                      <p className={`text-sm font-medium capitalize ${
                        payment.status === "completed"
                          ? "text-green-600"
                          : payment.status === "failed"
                          ? "text-red-600"
                          : "text-yellow-600"
                      }`}>
                        {payment.status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Profile Info */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <p className="font-medium">{user.name || "Not set"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium">{user.email || "Not set"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Member Since</p>
                <p className="font-medium">
                  {new Date(user.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
