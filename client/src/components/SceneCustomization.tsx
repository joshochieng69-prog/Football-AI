import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Zap } from "lucide-react";
import LoadingFootball from "./LoadingFootball";

interface SceneCustomizationProps {
  photoUrl: string;
  sessionId: string;
  onGenerationStart: () => void;
  onGenerationComplete: (image: any) => void;
  isGenerating: boolean;
}

const ACTION_TYPES = [
  { value: "scoring", label: "Scoring a Goal", emoji: "⚽" },
  { value: "dribbling", label: "Dribbling", emoji: "🏃" },
  { value: "celebrating", label: "Celebrating", emoji: "🎉" },
  { value: "tackling", label: "Tackling", emoji: "🛡️" },
  { value: "freeKick", label: "Free Kick", emoji: "🎯" },
  { value: "teamPhoto", label: "Team Photo", emoji: "👥" },
];

const JERSEY_KITS = [
  { value: "Manchester United Red", label: "Manchester United Red" },
  { value: "Liverpool Red", label: "Liverpool Red" },
  { value: "Arsenal Red", label: "Arsenal Red" },
  { value: "Chelsea Blue", label: "Chelsea Blue" },
  { value: "Manchester City Sky Blue", label: "Manchester City Sky Blue" },
  { value: "Real Madrid White", label: "Real Madrid White" },
  { value: "Barcelona Blue and Garnet", label: "Barcelona Blue and Garnet" },
  { value: "AC Milan Red and Black", label: "AC Milan Red and Black" },
  { value: "Inter Milan Blue and Black", label: "Inter Milan Blue and Black" },
  { value: "Juventus Black and White", label: "Juventus Black and White" },
  { value: "PSG Blue and Gold", label: "PSG Blue and Gold" },
  { value: "Bayern Munich Red", label: "Bayern Munich Red" },
  { value: "France National Team Blue", label: "France National Team Blue" },
  { value: "England National Team White", label: "England National Team White" },
  { value: "Brazil National Team Yellow and Green", label: "Brazil National Team Yellow and Green" },
  { value: "Argentina National Team Light Blue and White", label: "Argentina National Team Light Blue and White" },
];

const STADIUM_SETTINGS = [
  { value: "packedStadium", label: "Packed Stadium", emoji: "🏟️" },
  { value: "trainingGround", label: "Training Ground", emoji: "🌱" },
  { value: "nightMatch", label: "Night Match", emoji: "🌙" },
  { value: "worldCupFinal", label: "World Cup Final", emoji: "🏆" },
];

export default function SceneCustomization({
  photoUrl,
  sessionId,
  onGenerationStart,
  onGenerationComplete,
  isGenerating,
}: SceneCustomizationProps) {
  const [actionType, setActionType] = useState("scoring");
  const [jerseyKit, setJerseyKit] = useState("Manchester United Red");
  const [stadiumSetting, setStadiumSetting] = useState("packedStadium");
  const [playerName, setPlayerName] = useState("");
  const [playerNumber, setPlayerNumber] = useState("");

  const generateMutation = trpc.football.generateFootballImage.useMutation();

  const handleGenerate = async () => {
    if (!photoUrl) {
      toast.error("Please upload a photo first");
      return;
    }

    onGenerationStart();
    try {
      const result = await generateMutation.mutateAsync({
        photoUrl,
        customization: {
          actionType: actionType as any,
          jerseyKit,
          stadiumSetting: stadiumSetting as any,
          playerName: playerName || undefined,
          playerNumber: playerNumber || undefined,
        },
        sessionId,
      });

      onGenerationComplete(result.generation);
      toast.success("Image generated successfully!");
    } catch (error) {
      console.error("Generation error:", error);
      toast.error("Failed to generate image. Please try again.");
      // Reset loading state by calling onGenerationComplete with null
      // This ensures the loading indicator disappears on error
      onGenerationComplete(null as any);
    }
  };

  if (isGenerating) {
    return <LoadingFootball />;
  }

  return (
    <div className="space-y-6">
      {/* Action Type */}
      <div>
        <label className="block text-sm font-medium mb-3">Action Type</label>
        <div className="grid grid-cols-2 gap-2">
          {ACTION_TYPES.map((action) => (
            <button
              key={action.value}
              onClick={() => setActionType(action.value)}
              className={`p-3 rounded-lg border transition-all text-sm font-medium ${
                actionType === action.value
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-border/50 hover:border-accent/50 text-foreground"
              }`}
            >
              <span className="mr-2">{action.emoji}</span>
              {action.label}
            </button>
          ))}
        </div>
      </div>

      {/* Jersey Kit */}
      <div>
        <label className="block text-sm font-medium mb-3">Team Kit</label>
        <select
          value={jerseyKit}
          onChange={(e) => setJerseyKit(e.target.value)}
          className="w-full px-3 py-2 bg-input border border-border/50 rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        >
          {JERSEY_KITS.map((kit) => (
            <option key={kit.value} value={kit.value}>
              {kit.label}
            </option>
          ))}
        </select>
      </div>

      {/* Stadium Setting */}
      <div>
        <label className="block text-sm font-medium mb-3">Stadium Setting</label>
        <div className="grid grid-cols-2 gap-2">
          {STADIUM_SETTINGS.map((stadium) => (
            <button
              key={stadium.value}
              onClick={() => setStadiumSetting(stadium.value)}
              className={`p-3 rounded-lg border transition-all text-sm font-medium ${
                stadiumSetting === stadium.value
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-border/50 hover:border-accent/50 text-foreground"
              }`}
            >
              <span className="mr-2">{stadium.emoji}</span>
              {stadium.label}
            </button>
          ))}
        </div>
      </div>

      {/* Player Name */}
      <div>
        <label className="block text-sm font-medium mb-2">Player Name (Optional)</label>
        <input
          type="text"
          value={playerName}
          onChange={(e) => setPlayerName(e.target.value)}
          placeholder="e.g., John Smith"
          className="w-full px-3 py-2 bg-input border border-border/50 rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      {/* Player Number */}
      <div>
        <label className="block text-sm font-medium mb-2">Jersey Number (Optional)</label>
        <input
          type="number"
          value={playerNumber}
          onChange={(e) => setPlayerNumber(e.target.value)}
          placeholder="e.g., 7"
          min="1"
          max="99"
          className="w-full px-3 py-2 bg-input border border-border/50 rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      {/* Generate Button */}
      <Button
        onClick={handleGenerate}
        disabled={isGenerating || !photoUrl}
        className="w-full bg-accent hover:bg-accent/90 text-accent-foreground gap-2 py-6 font-semibold"
      >
        <Zap className="w-5 h-5" />
        {isGenerating ? "Generating..." : "Generate Image"}
      </Button>

      <p className="text-xs text-muted-foreground text-center">
        Image generation may take 10-30 seconds
      </p>
    </div>
  );
}
