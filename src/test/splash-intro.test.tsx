import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SplashIntro } from "@/components/stocky/SplashIntro";

describe("session-scoped introduction", () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.useFakeTimers();
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });
  it("plays first visit and remembers completion after three seconds", () => {
    render(<SplashIntro />);
    expect(sessionStorage.getItem("stocky-splash-seen")).toBeNull();
    act(() => vi.advanceTimersByTime(3000));
    expect(sessionStorage.getItem("stocky-splash-seen")).toBe("true");
  });
  it("records skip immediately and skips subsequent mounts in the same session", () => {
    const view = render(<SplashIntro />);
    fireEvent.click(view.getByRole("button", { name: "Skip Intro" }));
    expect(sessionStorage.getItem("stocky-splash-seen")).toBe("true");
    view.unmount();
    const refreshed = render(<SplashIntro />);
    expect(refreshed.queryByRole("dialog")).toBeNull();
  });
  it("can play in a new browser session", () => {
    sessionStorage.setItem("stocky-splash-seen", "true");
    const first = render(<SplashIntro />);
    first.unmount();
    sessionStorage.clear();
    const next = render(<SplashIntro />);
    expect(next.queryByRole("dialog")).not.toBeNull();
  });
  it("still dismisses safely if storage is blocked", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const view = render(<SplashIntro />);
    fireEvent.click(view.getByRole("button", { name: "Skip Intro" }));
    act(() => vi.advanceTimersByTime(650));
    expect(view.queryByRole("dialog")).toBeNull();
  });
});
