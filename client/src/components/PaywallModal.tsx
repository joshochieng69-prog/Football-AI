import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Zap, Crown } from "lucide-react";
import { useLocation } from "wouter";

interface PaywallModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTier: "free" | "pro" | "premium";
  generationsUsed: number;
  generationsLimit: number;
}

export default function PaywallModal({
  isOpen,
  onClose,
  currentTier,
  generationsUsed,
  generationsLimit,
}: PaywallModalProps) {
  const [, setLocation] = useLocation();

  const upgradePlans = [
    {
      id: "pro",
      name: "Pro",
      price: "$4.99/month",
      generations: "20 per day",
      description: "Perfect for regular players",
      features: ["20 generations daily", "HD quality", "All standard scenes", "Priority support"],
      icon: Zap,
    },
    {
      id: "premium",
      name: "Premium",
      price: "$9.99/month",
      generations: "Unlimited",
      description: "For the ultimate experience",
      features: ["Unlimited generations", "4K quality", "Exclusive scenes", "Priority queue"],
      icon: Crown,
    },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">Daily Limit Reached</DialogTitle>
          <DialogDescription>
            You've used all {generationsLimit} of your daily generations. Upgrade to create more!
          </DialogDescription>
        </DialogHeader>

        <div className="grid md:grid-cols-2 gap-4 my-6">
          {upgradePlans.map((plan) => {
            const Icon = plan.icon;
            return (
              <div
                key={plan.id}
                className={`border-2 rounded-lg p-6 transition-all ${
                  plan.id === "premium"
                    ? "border-accent bg-accent/10"
                    : "border-border hover:border-accent/50"
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="w-5 h-5 text-accent" />
                  <h3 className="font-bold text-lg">{plan.name}</h3>
                </div>

                <p className="text-muted-foreground text-sm mb-3">{plan.description}</p>

                <div className="mb-4">
                  <div className="text-2xl font-bold">{plan.price}</div>
                  <div className="text-sm text-accent font-medium">{plan.generations}</div>
                </div>

                <ul className="space-y-2 mb-6">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="text-sm flex gap-2">
                      <span className="text-accent">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>

                <Button
                  className="w-full"
                  variant={plan.id === "premium" ? "default" : "outline"}
                  onClick={() => {
                    onClose();
                    setLocation("/pricing");
                  }}
                >
                  Upgrade to {plan.name}
                </Button>
              </div>
            );
          })}
        </div>

        <div className="bg-muted/50 rounded-lg p-4 text-sm text-muted-foreground">
          <p>
            💡 <strong>Tip:</strong> You can also purchase individual generations for $0.99 each without a subscription.
          </p>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={onClose}>
            Maybe Later
          </Button>
          <Button
            className="flex-1"
            onClick={() => {
              onClose();
              setLocation("/pricing");
            }}
          >
            View All Plans
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
