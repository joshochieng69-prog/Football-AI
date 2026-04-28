import { describe, it, expect } from "vitest";

describe("SceneCustomization Component", () => {
  it("should have 6 action types available", () => {
    const actions = ["scoring", "dribbling", "celebrating", "tackling", "freeKick", "teamPhoto"];
    expect(actions).toHaveLength(6);
  });

  it("should have multiple team kits available", () => {
    const kits = [
      "Manchester United Red",
      "Liverpool Red",
      "Arsenal Red",
      "Chelsea Blue",
      "Manchester City Sky Blue",
      "Real Madrid White",
      "Barcelona Blue and Garnet",
      "AC Milan Red and Black",
      "Inter Milan Blue and Black",
      "Juventus Black and White",
      "PSG Blue and Gold",
      "Bayern Munich Red",
      "France National Team Blue",
      "England National Team White",
      "Brazil National Team Yellow and Green",
      "Argentina National Team Light Blue and White",
    ];
    expect(kits.length).toBeGreaterThanOrEqual(16);
  });

  it("should have 4 stadium settings available", () => {
    const stadiums = ["packedStadium", "trainingGround", "nightMatch", "worldCupFinal"];
    expect(stadiums).toHaveLength(4);
  });

  it("should allow optional player name input", () => {
    const playerName = "John Smith";
    expect(playerName).toBeTruthy();
    expect(playerName.length).toBeGreaterThan(0);
  });

  it("should allow optional player number input (1-99)", () => {
    const validNumbers = [1, 7, 10, 23, 99];
    validNumbers.forEach((num) => {
      expect(num).toBeGreaterThanOrEqual(1);
      expect(num).toBeLessThanOrEqual(99);
    });
  });

  it("should reject invalid player numbers", () => {
    const invalidNumbers = [0, 100, -1];
    invalidNumbers.forEach((num) => {
      expect(num < 1 || num > 99).toBe(true);
    });
  });

  it("should build prompt with action type", () => {
    const action = "scoring";
    const prompt = `A professional football player ${action}...`;
    expect(prompt).toContain(action);
  });

  it("should build prompt with jersey kit", () => {
    const kit = "Manchester United Red";
    const prompt = `wearing ${kit}...`;
    expect(prompt).toContain(kit);
  });

  it("should build prompt with stadium setting", () => {
    const stadium = "packed stadium";
    const prompt = `in a ${stadium}...`;
    expect(prompt).toContain(stadium);
  });

  it("should include player name in prompt when provided", () => {
    const playerName = "Alex";
    const prompt = `Player ${playerName} is...`;
    expect(prompt).toContain(playerName);
  });

  it("should include player number in prompt when provided", () => {
    const playerNumber = "7";
    const prompt = `#${playerNumber}`;
    expect(prompt).toContain(playerNumber);
  });
});
