import { Trophy } from "lucide-react";

export default function LoadingFootball() {
  return (
    <div className="flex flex-col items-center justify-center py-12 space-y-4">
      <div className="relative w-16 h-16">
        {/* Rotating ball */}
        <div className="absolute inset-0 animate-spin">
          <Trophy className="w-full h-full text-accent" />
        </div>
        
        {/* Pulsing background */}
        <div className="absolute inset-0 animate-pulse">
          <div className="w-full h-full rounded-full bg-accent/20" />
        </div>
      </div>
      
      <div className="text-center space-y-2">
        <p className="text-sm font-semibold text-foreground">Generating Your Football Moment...</p>
        <p className="text-xs text-muted-foreground">This may take 10-30 seconds</p>
      </div>

      {/* Animated dots */}
      <div className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-full bg-accent animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  );
}
