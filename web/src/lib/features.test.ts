import { it, expect } from "vitest";
import { availableActions, resolvePlannedFeature } from "./features";
it("lets users reach creation directly from unavailable sections", () =>
  expect(availableActions(true).some((a) => a.href === "/devices/new")).toBe(
    true,
  ));
it("hides write shortcuts on a read-only site", () =>
  expect(availableActions(false).some((a) => a.href === "/devices/new")).toBe(
    false,
  ));
it("does not turn unknown URLs into under-construction screens", () => {
  expect(resolvePlannedFeature("profile")).toBe("profile");
  expect(resolvePlannedFeature("login")).toBe("profile");
  expect(resolvePlannedFeature("random")).toBeUndefined();
  expect(resolvePlannedFeature("__proto__")).toBeUndefined();
});
