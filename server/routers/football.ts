import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { generateImage } from "../_core/imageGeneration";
import { storagePut } from "../storage";
import { createGeneration, addToGenerationHistory } from "../db";
import { TRPCError } from "@trpc/server";

// Validation schemas
const customizationSchema = z.object({
  actionType: z.enum(["scoring", "dribbling", "celebrating", "tackling", "freeKick", "teamPhoto"]),
  jerseyKit: z.string().min(1, "Jersey kit is required"),
  stadiumSetting: z.enum(["packedStadium", "trainingGround", "nightMatch", "worldCupFinal"]),
  playerName: z.string().optional(),
  playerNumber: z.string().optional(),
});

type Customization = z.infer<typeof customizationSchema>;

// Helper function to build a detailed prompt for image generation
function buildGenerationPrompt(customization: Customization, uploadedPhotoUrl: string): string {
  const actionDescriptions: Record<string, string> = {
    scoring: "scoring a spectacular goal with celebration",
    dribbling: "dribbling the ball with impressive skill and control",
    celebrating: "celebrating a victory with teammates",
    tackling: "making a strong defensive tackle",
    freeKick: "taking a powerful free kick",
    teamPhoto: "posing with the team for a professional team photo",
  };

  const stadiumDescriptions: Record<string, string> = {
    packedStadium: "in a packed stadium with roaring fans in the background",
    trainingGround: "on a professional training ground with clear weather",
    nightMatch: "under stadium lights during a night match with dramatic lighting",
    worldCupFinal: "in a World Cup final match with massive crowds and national flags",
  };

  const actionDesc = actionDescriptions[customization.actionType];
  const stadiumDesc = stadiumDescriptions[customization.stadiumSetting];

  let prompt = `A professional football (soccer) player ${actionDesc} ${stadiumDesc}. `;
  prompt += `The player is wearing a ${customization.jerseyKit} kit. `;

  if (customization.playerName) {
    prompt += `The player's name is ${customization.playerName}. `;
  }
  if (customization.playerNumber) {
    prompt += `Jersey number ${customization.playerNumber}. `;
  }

  prompt += `The image should be photorealistic, high-quality, and capture the intensity and excitement of professional football. The player should be clearly visible and recognizable, seamlessly integrated into the football scene.`;

  return prompt;
}

// Helper to validate image and detect MIME type
async function validateImage(
  buffer: Buffer,
  filename: string
): Promise<{ valid: boolean; error?: string; mimeType?: string }> {
  // Check file size (max 10MB)
  const maxSizeBytes = 10 * 1024 * 1024;
  if (buffer.length > maxSizeBytes) {
    return { valid: false, error: "Image size exceeds 10MB limit" };
  }

  // Check file type by magic bytes
  const jpegMagic = Buffer.from([0xff, 0xd8, 0xff]);
  const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
  const webpMagic = Buffer.from([0x52, 0x49, 0x46, 0x46]);

  const isJpeg = buffer.slice(0, 3).equals(jpegMagic);
  const isPng = buffer.slice(0, 4).equals(pngMagic);
  const isWebp = buffer.slice(0, 4).equals(webpMagic) && buffer.slice(8, 12).toString() === "WEBP";

  if (isJpeg) {
    return { valid: true, mimeType: "image/jpeg" };
  }
  if (isPng) {
    return { valid: true, mimeType: "image/png" };
  }
  if (isWebp) {
    return { valid: true, mimeType: "image/webp" };
  }

  return { valid: false, error: "Only JPEG, PNG, and WebP images are supported" };
}

export const footballRouter = router({
  // Upload and store user's photo
  uploadPhoto: protectedProcedure
    .input(
      z.object({
        imageBuffer: z.string(), // base64 encoded image
        filename: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        // Decode base64
        const buffer = Buffer.from(input.imageBuffer, "base64");

        // Validate image
        const validation = await validateImage(buffer, input.filename);
        if (!validation.valid) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: validation.error || "Invalid image",
          });
        }

        // Upload to storage with correct MIME type
        const fileKey = `football-photos/${ctx.user.id}/${Date.now()}-${input.filename}`;
        const { url } = await storagePut(fileKey, buffer, validation.mimeType || "image/jpeg");

        return {
          success: true,
          photoUrl: url,
          filename: input.filename,
        };
      } catch (error) {
        console.error("[Football] Photo upload failed:", error);
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to upload photo. Please try again.",
        });
      }
    }),

  // Generate football image with AI
  generateFootballImage: protectedProcedure
    .input(
      z.object({
        photoUrl: z.string().url(),
        customization: customizationSchema,
        sessionId: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        // Build the prompt
        const prompt = buildGenerationPrompt(input.customization, input.photoUrl);

        // Generate image using the built-in helper
        const result = await generateImage({
          prompt,
          originalImages: [
            {
              url: input.photoUrl,
              mimeType: "image/jpeg",
            },
          ],
        });
        const generatedImageUrl = result.url || "";
        if (!generatedImageUrl) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Image generation returned no URL",
          });
        }

        // Save generation record to database
        const generation = await createGeneration({
          userId: ctx.user.id,
          uploadedPhotoUrl: input.photoUrl,
          generatedImageUrl,
          customizationOptions: input.customization,
          generationPrompt: prompt,
        });

        if (!generation) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to save generation record",
          });
        }

        // Add to session history
        await addToGenerationHistory({
          userId: ctx.user.id,
          generationId: generation.id,
          sessionId: input.sessionId,
        });

        return {
          success: true,
          generation: {
            id: generation.id,
            generatedImageUrl,
            customization: input.customization,
            createdAt: generation.createdAt,
          },
        };
      } catch (error) {
        console.error("[Football] Image generation failed:", error);
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to generate image. Please try again.",
        });
      }
    }),

  // Get generation history for current session
  getSessionHistory: protectedProcedure
    .input(z.object({ sessionId: z.string() }))
    .query(async ({ input, ctx }) => {
      try {
        const { getGenerationHistoryBySessionId } = await import("../db");
        const generations = await getGenerationHistoryBySessionId(input.sessionId);
        return {
          success: true,
          generations: generations.map((g) => ({
            id: g.id,
            generatedImageUrl: g.generatedImageUrl,
            customization: g.customizationOptions,
            createdAt: g.createdAt,
          })),
        };
      } catch (error) {
        console.error("[Football] Failed to get session history:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to retrieve history",
        });
      }
    }),
});
