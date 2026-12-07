import { describe, expect, it } from "vitest";
import { validateSignIn, validateSignUp } from "./validate.js";

describe("auth validation", () => {
  it("accepts a normal game account", () => {
    expect(validateSignUp({ displayName: "Ada", email: "ada@example.com", password: "correct-horse" })).toBeNull();
  });

  it("rejects a short password and a one-letter name", () => {
    expect(validateSignUp({ displayName: "A", email: "ada@example.com", password: "correct-horse" })).toMatch(/display name/i);
    expect(validateSignIn({ email: "ada@example.com", password: "short" })).toMatch(/8 characters/);
  });
});
