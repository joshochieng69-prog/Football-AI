import { useState, useRef } from "react";
import { Upload, Camera, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

interface PhotoUploadProps {
  onPhotoUpload: (photoUrl: string | null) => void;
  uploadedPhotoUrl: string | null;
}

export default function PhotoUpload({ onPhotoUpload, uploadedPhotoUrl }: PhotoUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const uploadPhotoMutation = trpc.football.uploadPhoto.useMutation();

  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
  const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

  const compressImage = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          let width = img.width;
          let height = img.height;

          // Resize if too large
          const maxDim = 1200;
          if (width > height) {
            if (width > maxDim) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            }
          } else {
            if (height > maxDim) {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Failed to get canvas context"));
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL("image/jpeg", 0.8);
          resolve(compressed);
        };
        img.onerror = () => reject(new Error("Failed to load image"));
        img.src = e.target?.result as string;
      };
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsDataURL(file);
    });
  };

  const validateFile = (file: File): { valid: boolean; error?: string } => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return { valid: false, error: "Only JPEG, PNG, and WebP images are supported" };
    }
    if (file.size > MAX_FILE_SIZE) {
      return { valid: false, error: "Image size exceeds 10MB limit" };
    }
    return { valid: true };
  };

  const handleFileSelect = async (file: File) => {
    const validation = validateFile(file);
    if (!validation.valid) {
      toast.error(validation.error || "Invalid image");
      return;
    }

    setIsUploading(true);
    try {
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);

      // Compress and upload
      const compressed = await compressImage(file);
      const base64Data = compressed.split(",")[1];

      const result = await uploadPhotoMutation.mutateAsync({
        imageBuffer: base64Data,
        filename: file.name,
      });

      onPhotoUpload(result.photoUrl);
      toast.success("Photo uploaded successfully!");
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Failed to upload photo. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleCameraCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  if (uploadedPhotoUrl || preview) {
    return (
      <div className="space-y-4">
        <div className="relative rounded-lg overflow-hidden border border-border/50 bg-muted/30">
          <img
            src={(preview || uploadedPhotoUrl) as string}
            alt="Uploaded photo"
            className="w-full h-64 object-cover"
          />
        <button
          onClick={() => {
            setPreview(null);
            onPhotoUpload(null as any);
            if (fileInputRef.current) fileInputRef.current.value = "";
          }}
            className="absolute top-2 right-2 bg-destructive hover:bg-destructive/90 text-destructive-foreground rounded-full p-2 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-sm text-muted-foreground text-center">Photo ready for generation</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Drag and Drop Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
          isDragging ? "border-accent bg-accent/5" : "border-border/50 hover:border-accent/50"
        }`}
      >
        <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
        <p className="font-medium mb-1">Drag and drop your photo</p>
        <p className="text-sm text-muted-foreground">or click to browse</p>
        <input
          ref={fileInputRef}
          type="file"
          accept={ALLOWED_TYPES.join(",")}
          onChange={handleFileInputChange}
          className="hidden"
          disabled={isUploading}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="mt-4 text-accent hover:text-accent/80 text-sm font-medium transition-colors"
          disabled={isUploading}
        >
          {isUploading ? "Uploading..." : "Browse Files"}
        </button>
      </div>

      {/* Camera Button for Mobile */}
      <div>
        <Button
          onClick={() => cameraInputRef.current?.click()}
          variant="outline"
          className="w-full gap-2"
          disabled={isUploading}
        >
          <Camera className="w-4 h-4" />
          Take Photo with Camera
        </Button>
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleCameraCapture}
          className="hidden"
          disabled={isUploading}
        />
      </div>

      <p className="text-xs text-muted-foreground text-center">
        JPEG, PNG, or WebP • Max 10MB
      </p>
    </div>
  );
}
