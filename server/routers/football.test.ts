import { describe, it, expect, vi, beforeEach } from "vitest";
import { footballRouter } from "./football";
import { TRPCError } from "@trpc/server";

// Mock the database and storage functions
vi.mock("../db", () => ({
  createGeneration: vi.fn(),
  addToGenerationHistory: vi.fn(),
  getGenerationHistoryBySessionId: vi.fn(),
}));

vi.mock("../storage", () => ({
  storagePut: vi.fn(),
}));

vi.mock("../_core/imageGeneration", () => ({
  generateImage: vi.fn(),
}));

import { createGeneration, addToGenerationHistory, getGenerationHistoryBySessionId } from "../db";
import { storagePut } from "../storage";
import { generateImage } from "../_core/imageGeneration";

describe("Football Router", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("uploadPhoto", () => {
    it("should reject invalid file types", async () => {
      const caller = footballRouter.createCaller({
        user: { id: 1, openId: "test", email: "test@example.com", name: "Test", role: "user" as const },
      } as any);

      // Invalid file type (GIF magic bytes)
      const invalidBuffer = Buffer.from([0x47, 0x49, 0x46, 0x38]);
      const base64Invalid = invalidBuffer.toString("base64");

      await expect(
        caller.uploadPhoto({
          imageBuffer: base64Invalid,
          filename: "test.gif",
        })
      ).rejects.toThrow("Only JPEG, PNG, and WebP images are supported");
    });

    it("should reject files larger than 10MB", async () => {
      const caller = footballRouter.createCaller({
        user: { id: 1, openId: "test", email: "test@example.com", name: "Test", role: "user" as const },
      } as any);

      // Create a buffer larger than 10MB
      const largeBuffer = Buffer.alloc(11 * 1024 * 1024);
      const base64Large = largeBuffer.toString("base64");

      await expect(
        caller.uploadPhoto({
          imageBuffer: base64Large,
          filename: "large.jpg",
        })
      ).rejects.toThrow("Image size exceeds 10MB limit");
    });

    it("should successfully upload a valid JPEG", async () => {
      const caller = footballRouter.createCaller({
        user: { id: 1, openId: "test", email: "test@example.com", name: "Test", role: "user" as const },
      } as any);

      // Valid JPEG magic bytes
      const jpegBuffer = Buffer.from([0xff, 0xd8, 0xff, 0xe0, ...Array(100).fill(0)]);
      const base64Jpeg = jpegBuffer.toString("base64");

      vi.mocked(storagePut).mockResolvedValueOnce({
        url: "https://example.com/photo.jpg",
        key: "football-photos/1/123-test.jpg",
      });

      const result = await caller.uploadPhoto({
        imageBuffer: base64Jpeg,
        filename: "test.jpg",
      });

      expect(result.success).toBe(true);
      expect(result.photoUrl).toBe("https://example.com/photo.jpg");
      expect(storagePut).toHaveBeenCalledWith(
        expect.stringContaining("football-photos/1/"),
        expect.any(Buffer),
        "image/jpeg"
      );
    });

    it("should successfully upload a valid PNG", async () => {
      const caller = footballRouter.createCaller({
        user: { id: 1, openId: "test", email: "test@example.com", name: "Test", role: "user" as const },
      } as any);

      // Valid PNG magic bytes
      const pngBuffer = Buffer.from([0x89, 0x50, 0x4e, 0x47, ...Array(100).fill(0)]);
      const base64Png = pngBuffer.toString("base64");

      vi.mocked(storagePut).mockResolvedValueOnce({
        url: "https://example.com/photo.png",
        key: "football-photos/1/123-test.png",
      });

      const result = await caller.uploadPhoto({
        imageBuffer: base64Png,
        filename: "test.png",
      });

      expect(result.success).toBe(true);
      expect(storagePut).toHaveBeenCalledWith(
        expect.stringContaining("football-photos/1/"),
        expect.any(Buffer),
        "image/png"
      );
    });
  });

  describe("generateFootballImage", () => {
    it("should generate an image with valid customization", async () => {
      const caller = footballRouter.createCaller({
        user: { id: 1, openId: "test", email: "test@example.com", name: "Test", role: "user" as const },
      } as any);

      vi.mocked(generateImage).mockResolvedValueOnce({
        url: "https://example.com/generated.jpg",
      });

      vi.mocked(createGeneration).mockResolvedValueOnce({
        id: 1,
        userId: 1,
        uploadedPhotoUrl: "https://example.com/photo.jpg",
        generatedImageUrl: "https://example.com/generated.jpg",
        customizationOptions: {
          actionType: "scoring",
          jerseyKit: "Manchester United Red",
          stadiumSetting: "packedStadium",
          playerName: "John Smith",
          playerNumber: "7",
        },
        generationPrompt: "A professional football player scoring...",
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await caller.generateFootballImage({
        photoUrl: "https://example.com/photo.jpg",
        customization: {
          actionType: "scoring",
          jerseyKit: "Manchester United Red",
          stadiumSetting: "packedStadium",
          playerName: "John Smith",
          playerNumber: "7",
        },
        sessionId: "session-123",
      });

      expect(result.success).toBe(true);
      expect(result.generation.generatedImageUrl).toBe("https://example.com/generated.jpg");
      expect(generateImage).toHaveBeenCalled();
      expect(createGeneration).toHaveBeenCalled();
      expect(addToGenerationHistory).toHaveBeenCalled();
    });

    it("should handle generation errors gracefully", async () => {
      const caller = footballRouter.createCaller({
        user: { id: 1, openId: "test", email: "test@example.com", name: "Test", role: "user" as const },
      } as any);

      vi.mocked(generateImage).mockRejectedValueOnce(new Error("Generation failed"));

      await expect(
        caller.generateFootballImage({
          photoUrl: "https://example.com/photo.jpg",
          customization: {
            actionType: "scoring",
            jerseyKit: "Manchester United Red",
            stadiumSetting: "packedStadium",
          },
          sessionId: "session-123",
        })
      ).rejects.toThrow("Failed to generate image");
    });

    it("should build correct prompt with player details", async () => {
      const caller = footballRouter.createCaller({
        user: { id: 1, openId: "test", email: "test@example.com", name: "Test", role: "user" as const },
      } as any);

      vi.mocked(generateImage).mockResolvedValueOnce({
        url: "https://example.com/generated.jpg",
      });

      vi.mocked(createGeneration).mockResolvedValueOnce({
        id: 1,
        userId: 1,
        uploadedPhotoUrl: "https://example.com/photo.jpg",
        generatedImageUrl: "https://example.com/generated.jpg",
        customizationOptions: {
          actionType: "dribbling",
          jerseyKit: "Barcelona Blue and Garnet",
          stadiumSetting: "nightMatch",
          playerName: "Alex",
          playerNumber: "10",
        },
        generationPrompt: expect.stringContaining("dribbling"),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await caller.generateFootballImage({
        photoUrl: "https://example.com/photo.jpg",
        customization: {
          actionType: "dribbling",
          jerseyKit: "Barcelona Blue and Garnet",
          stadiumSetting: "nightMatch",
          playerName: "Alex",
          playerNumber: "10",
        },
        sessionId: "session-123",
      });

      const callArgs = vi.mocked(generateImage).mock.calls[0];
      expect(callArgs[0].prompt).toContain("dribbling");
      expect(callArgs[0].prompt).toContain("Barcelona Blue and Garnet");
      expect(callArgs[0].prompt).toContain("night match");
      expect(callArgs[0].prompt).toContain("Alex");
      expect(callArgs[0].prompt).toContain("10");
    });
  });

  describe("getSessionHistory", () => {
    it("should retrieve session history", async () => {
      const caller = footballRouter.createCaller({
        user: { id: 1, openId: "test", email: "test@example.com", name: "Test", role: "user" as const },
      } as any);

      const mockGenerations = [
        {
          id: 1,
          userId: 1,
          uploadedPhotoUrl: "https://example.com/photo.jpg",
          generatedImageUrl: "https://example.com/gen1.jpg",
          customizationOptions: {
            actionType: "scoring",
            jerseyKit: "Manchester United Red",
            stadiumSetting: "packedStadium",
          },
          generationPrompt: "A professional football player scoring...",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      vi.mocked(getGenerationHistoryBySessionId).mockResolvedValueOnce(mockGenerations as any);

      const result = await caller.getSessionHistory({
        sessionId: "session-123",
      });

      expect(result.success).toBe(true);
      expect(result.generations).toHaveLength(1);
      expect(result.generations[0].generatedImageUrl).toBe("https://example.com/gen1.jpg");
    });
  });
});
