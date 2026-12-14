import { describe, expect, it } from "vitest";
import { educationalFallback, isFallbackFailure, LESSONS } from "@/lib/ai/educational-fallback";
import { FINANCE_ONLY_REFUSAL } from "@/lib/finance-guardrails";

describe("educational fallback safety", () => {
  for (const title of [
    "P/E Ratio",
    "EPS",
    "Market Capitalization",
    "RSI",
    "MACD",
    "Moving Averages",
    "CAGR",
    "SIP",
    "Bull Markets",
    "Bear Markets",
    "Diversification",
    "Risk Management",
  ]) {
    it(`supports ${title} with a complete structured lesson`, () => {
      const lesson = LESSONS.find((entry) => entry.match.test(`Explain ${title}`));
      expect(lesson?.title).toBe(title);
      expect(lesson?.definition.length).toBeGreaterThan(20);
      expect(lesson?.explanation.length).toBeGreaterThan(20);
      expect(lesson?.example.length).toBeGreaterThan(20);
      expect(lesson?.risk.length).toBeGreaterThan(20);
    });
  }
  it("retains finance-only refusal even when the provider fails", () => {
    expect(educationalFallback("Write a recipe for dinner")).toBe(FINANCE_ONLY_REFUSAL);
  });
  it("does not infer unsupported financial news or current prices", () => {
    const answer = educationalFallback("What is NVDA's current price?");
    expect(answer).not.toContain("[🟢 LIVE:");
    expect(
      LESSONS.filter((lesson) => lesson.match.test("What is NVDA's current price?")),
    ).toHaveLength(0);
  });
  it.each([402, 408, 429, 500, 503])("recovers upstream HTTP %s", (statusCode) => {
    expect(isFallbackFailure({ statusCode })).toBe(true);
  });
  it.each([400, 401, 403, 404])("does not replace terminal HTTP %s with a lesson", (statusCode) => {
    expect(isFallbackFailure({ statusCode })).toBe(false);
  });
  it("handles network and timeout failures but not user cancellation", () => {
    expect(isFallbackFailure(new TypeError("fetch failed"))).toBe(true);
    expect(isFallbackFailure({ name: "TimeoutError" })).toBe(true);
    expect(isFallbackFailure({ name: "AbortError" })).toBe(false);
  });
});
