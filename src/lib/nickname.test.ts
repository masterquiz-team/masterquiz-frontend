import { describe, expect, it } from "vitest";
import { NICKNAME_MAX_LENGTH, validateNickname } from "./nickname";

describe("validateNickname", () => {
  it("accepts Latin letters, digits and inner spaces", () => {
    for (const value of ["Ada", "Player 42", "  QuizPlayer  ", "Guest12"])
      expect(validateNickname(value)).toBeNull();
  });

  it("requires a value", () => {
    expect(validateNickname("   ")).toBe("This field is required.");
  });

  it("limits the length", () => {
    expect(validateNickname("a".repeat(NICKNAME_MAX_LENGTH))).toBeNull();
    expect(validateNickname("a".repeat(NICKNAME_MAX_LENGTH + 1))).toBe(
      "Use at most 50 characters.",
    );
  });

  it("rejects what the backend rejects", () => {
    for (const value of ["Кіріто", "kirito_22", "Zoë", "!!!", "a.b"])
      expect(validateNickname(value)).toBe(
        "Use only Latin letters, digits and spaces.",
      );
  });
});
