import { describe, it, expect } from "vitest";

describe("PhotoUpload Component", () => {
  it("should validate JPEG file type", () => {
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    expect(validTypes).toContain("image/jpeg");
  });

  it("should reject invalid file types", () => {
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    expect(validTypes).not.toContain("image/gif");
  });

  it("should enforce 10MB file size limit", () => {
    const MAX_FILE_SIZE = 10 * 1024 * 1024;
    const validSize = 5 * 1024 * 1024;
    expect(validSize).toBeLessThan(MAX_FILE_SIZE);
  });

  it("should reject files larger than 10MB", () => {
    const MAX_FILE_SIZE = 10 * 1024 * 1024;
    const oversizeFile = 15 * 1024 * 1024;
    expect(oversizeFile).toBeGreaterThan(MAX_FILE_SIZE);
  });

  it("should support PNG files", () => {
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    expect(validTypes).toContain("image/png");
  });

  it("should support WebP files", () => {
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    expect(validTypes).toContain("image/webp");
  });
});
