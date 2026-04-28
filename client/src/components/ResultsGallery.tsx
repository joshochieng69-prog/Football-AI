import { Download, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface GeneratedImage {
  id: number;
  generatedImageUrl: string;
  customization: {
    actionType: string;
    jerseyKit: string;
    stadiumSetting: string;
    playerName?: string;
    playerNumber?: string;
  };
  createdAt: Date;
}

interface ResultsGalleryProps {
  images: GeneratedImage[];
}

const ACTION_LABELS: Record<string, string> = {
  scoring: "Scoring a Goal",
  dribbling: "Dribbling",
  celebrating: "Celebrating",
  tackling: "Tackling",
  freeKick: "Free Kick",
  teamPhoto: "Team Photo",
};

const STADIUM_LABELS: Record<string, string> = {
  packedStadium: "Packed Stadium",
  trainingGround: "Training Ground",
  nightMatch: "Night Match",
  worldCupFinal: "World Cup Final",
};

export default function ResultsGallery({ images }: ResultsGalleryProps) {
  const handleDownload = async (imageUrl: string, index: number) => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `soccerstar-${index + 1}.jpg`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success("Image downloaded successfully!");
    } catch (error) {
      console.error("Download error:", error);
      toast.error("Failed to download image");
    }
  };

  const handleGenerateVariation = () => {
    toast.info("Variations feature coming soon!");
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {images.map((image, index) => (
        <div key={image.id} className="group">
          <div className="relative overflow-hidden rounded-lg border border-border/50 bg-muted/30 hover:border-accent/50 transition-colors">
            {/* Image */}
            <div className="relative overflow-hidden rounded-lg bg-black">
              <img
                src={image.generatedImageUrl}
                alt={`Generated football image ${index + 1}`}
                loading="lazy"
                className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
              />
              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
                <Button
                  onClick={() => handleDownload(image.generatedImageUrl, index)}
                  size="sm"
                  className="bg-accent hover:bg-accent/90 text-accent-foreground gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download
                </Button>
                <Button
                  onClick={handleGenerateVariation}
                  size="sm"
                  variant="outline"
                  className="gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  Vary
                </Button>
              </div>
            </div>

            {/* Details */}
            <div className="p-4 space-y-2">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-accent">
                  {ACTION_LABELS[image.customization.actionType] || image.customization.actionType}
                </p>
                <p className="text-xs text-muted-foreground">
                  {image.customization.jerseyKit}
                </p>
                <p className="text-xs text-muted-foreground">
                  {STADIUM_LABELS[image.customization.stadiumSetting] || image.customization.stadiumSetting}
                </p>
                {image.customization.playerName && (
                  <p className="text-xs text-muted-foreground">
                    #{image.customization.playerNumber || "?"} {image.customization.playerName}
                  </p>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {new Date(image.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
