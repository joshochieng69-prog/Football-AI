import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import { Trophy, LogOut, Settings, DollarSign } from "lucide-react";
import { trpc } from "@/lib/trpc";
import PhotoUpload from "@/components/PhotoUpload";
import SceneCustomization from "@/components/SceneCustomization";
import ResultsGallery from "@/components/ResultsGallery";
import PaywallModal from "@/components/PaywallModal";

export default function AppPage() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const [, navigate] = useLocation();
  const [sessionId] = useState(() => `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string | null>(null);
  const [generatedImages, setGeneratedImages] = useState<any[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);

  const canGenerateQuery = trpc.payments.canGenerate.useQuery();

  const handlePhotoUpload = (url: string | null) => {
    setUploadedPhotoUrl(url);
  };

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate("/");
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

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="border-b border-border/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-accent" />
            <span className="text-xl font-bold bg-gradient-to-r from-accent to-accent/60 bg-clip-text text-transparent">
              SoccerStar AI
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">{user?.name}</span>
            <Button
              onClick={() => navigate("/pricing")}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <DollarSign className="w-4 h-4" />
              Pricing
            </Button>
            <Button
              onClick={() => navigate("/account")}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <Settings className="w-4 h-4" />
              Account
            </Button>
            <Button
              onClick={() => {
                logout();
                navigate("/");
              }}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container max-w-7xl mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Upload & Customization */}
          <div className="lg:col-span-1 space-y-6">
            {/* Photo Upload */}
            <div className="bg-card border border-border/50 rounded-xl p-6">
              <h2 className="text-xl font-bold mb-4">Upload Your Photo</h2>
              <PhotoUpload onPhotoUpload={handlePhotoUpload} uploadedPhotoUrl={uploadedPhotoUrl} />
            </div>

            {/* Scene Customization */}
            {uploadedPhotoUrl && (
              <div className="bg-card border border-border/50 rounded-xl p-6">
                <h2 className="text-xl font-bold mb-4">Customize Your Scene</h2>
                <SceneCustomization
                  photoUrl={uploadedPhotoUrl}
                  sessionId={sessionId}
                  onGenerationStart={() => setIsGenerating(true)}
                  onGenerationComplete={(image: any) => {
                    setIsGenerating(false);
                    if (image && image.id) {
                      setGeneratedImages((prev) => [image, ...prev]);
                      // Check if limit reached after generation
                      setTimeout(() => {
                        canGenerateQuery.refetch().then((result) => {
                          if (result.data && !result.data.canGenerate) {
                            setShowPaywall(true);
                          }
                        });
                      }, 1000);
                    }
                  }}
                  isGenerating={isGenerating}
                />
              </div>
            )}
          </div>

          {/* Right Column - Results Gallery */}
          <div className="lg:col-span-2">
            <div className="bg-card border border-border/50 rounded-xl p-6">
              <h2 className="text-xl font-bold mb-4">Your Generated Images</h2>
              {generatedImages.length === 0 ? (
                <div className="text-center py-12">
                  <Trophy className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <p className="text-muted-foreground">Upload a photo and customize your scene to get started!</p>
                </div>
              ) : (
                <ResultsGallery images={generatedImages} />
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Paywall Modal */}
      {canGenerateQuery.data && (
        <PaywallModal
          isOpen={showPaywall}
          onClose={() => setShowPaywall(false)}
          currentTier={canGenerateQuery.data.tier as "free" | "pro" | "premium"}
          generationsUsed={canGenerateQuery.data.currentCount}
          generationsLimit={canGenerateQuery.data.limit}
        />
      )}
    </div>
  );
}
