import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import { ArrowRight, Zap, Sparkles, Trophy } from "lucide-react";
import { useEffect } from "react";

const HERO_IMAGES = [
  {
    url: "https://d2xsxph8kpxj0f.cloudfront.net/310519663607814679/dnFgJTENeo755UiTpNrTQG/hero-goal-celebration-k6mpbmKcfbvvZh7pkscU5G.webp",
    alt: "Goal celebration",
    title: "Score the Winning Goal",
  },
  {
    url: "https://d2xsxph8kpxj0f.cloudfront.net/310519663607814679/dnFgJTENeo755UiTpNrTQG/hero-dribbling-action-g9uubjqWrXNv8VPNSMx2Qn.webp",
    alt: "Dribbling action",
    title: "Master the Dribble",
  },
  {
    url: "https://d2xsxph8kpxj0f.cloudfront.net/310519663607814679/dnFgJTENeo755UiTpNrTQG/hero-team-photo-VqPUQcpqko2qhawnGSa2wV.webp",
    alt: "Team photo",
    title: "World Cup Glory",
  },
];

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (isAuthenticated && !loading) {
      navigate("/app");
    }
  }, [isAuthenticated, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin">
          <Trophy className="w-12 h-12 text-accent" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="border-b border-border/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-accent" />
            <span className="text-xl font-bold bg-gradient-to-r from-accent to-accent/60 bg-clip-text text-transparent">
              SoccerStar AI
            </span>
          </div>
          {!isAuthenticated && (
            <Button
              onClick={() => (window.location.href = getLoginUrl())}
              className="bg-accent hover:bg-accent/90 text-accent-foreground"
            >
              Sign In
            </Button>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 md:py-32">
        {/* Animated background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-accent/10 via-background to-background" />

        <div className="container max-w-6xl mx-auto px-4 relative z-10">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left side - Content */}
            <div className="space-y-8">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent/10 border border-accent/30 rounded-full">
                  <Sparkles className="w-4 h-4 text-accent" />
                  <span className="text-sm text-accent font-medium">AI-Powered Football Magic</span>
                </div>

                <h1 className="text-5xl md:text-6xl font-bold leading-tight">
                  Become a <span className="text-accent">Football Legend</span>
                </h1>

                <p className="text-xl text-muted-foreground leading-relaxed">
                  Upload your photo and watch AI transform you into a professional football player in iconic match scenarios. Generate stunning, photorealistic images of yourself playing at the highest level.
                </p>
              </div>

              {/* Features */}
              <div className="space-y-3">
                {[
                  { icon: Zap, text: "Instant AI Generation" },
                  { icon: Trophy, text: "Multiple Scenarios & Kits" },
                  { icon: Sparkles, text: "Photorealistic Quality" },
                ].map((feature, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <feature.icon className="w-5 h-5 text-accent flex-shrink-0" />
                    <span className="text-foreground font-medium">{feature.text}</span>
                  </div>
                ))}
              </div>

              {/* CTA Button */}
              <div className="pt-4">
                <Button
                  onClick={() => (window.location.href = getLoginUrl())}
                  size="lg"
                  className="bg-accent hover:bg-accent/90 text-accent-foreground gap-2 text-lg px-8 py-6 rounded-lg"
                >
                  Get Started Now
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Right side - Image Carousel */}
            <div className="relative h-96 md:h-full min-h-96">
              <div className="grid grid-cols-1 gap-4 h-full">
                {HERO_IMAGES.map((img, i) => (
                  <div
                    key={i}
                    className="relative overflow-hidden rounded-xl border border-border/50 shadow-2xl hover:shadow-accent/20 transition-all duration-300 group"
                  >
                    <img
                      src={img.url}
                      alt={img.alt}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                      <p className="text-white font-semibold">{img.title}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 border-t border-border/50">
        <div className="container max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-lg text-muted-foreground">Three simple steps to become a football star</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "1",
                title: "Upload Your Photo",
                description: "Share a clear photo of yourself. Drag and drop, file picker, or use your camera.",
              },
              {
                step: "2",
                title: "Customize Your Scene",
                description: "Choose your action, team kit, stadium, and add your name and number.",
              },
              {
                step: "3",
                title: "Generate & Download",
                description: "AI creates a photorealistic image of you as a professional football player.",
              },
            ].map((item, i) => (
              <div key={i} className="relative">
                <div className="bg-card border border-border/50 rounded-xl p-8 text-center h-full hover:border-accent/50 transition-colors">
                  <div className="w-12 h-12 bg-accent text-accent-foreground rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                    {item.step}
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
                  <p className="text-muted-foreground">{item.description}</p>
                </div>
                {i < 2 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                    <ArrowRight className="w-6 h-6 text-accent/50" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 border-t border-border/50 bg-gradient-to-b from-accent/5 to-background">
        <div className="container max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Become a Legend?</h2>
          <p className="text-xl text-muted-foreground mb-8">
            Join thousands of football fans creating their ultimate football moments with AI.
          </p>
          <Button
            onClick={() => (window.location.href = getLoginUrl())}
            size="lg"
            className="bg-accent hover:bg-accent/90 text-accent-foreground gap-2 text-lg px-8 py-6 rounded-lg"
          >
            Start Creating Now
            <ArrowRight className="w-5 h-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8 bg-card/50">
        <div className="container max-w-6xl mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; 2026 SoccerStar AI. Transform yourself into a football legend.</p>
        </div>
      </footer>
    </div>
  );
}
