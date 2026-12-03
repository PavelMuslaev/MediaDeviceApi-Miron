import { expect, it } from "vitest";
import { isSameOriginRequest } from "./request-policy";
it("accepts the public Host when Next normalizes its internal URL to localhost", () => {
  expect(
    isSameOriginRequest(
      new Headers({ origin: "http://127.0.0.1:4173", host: "127.0.0.1:4173" }),
      "http://localhost:4173/api/devices",
    ),
  ).toBe(true);
});
it("accepts HTTPS terminated by the trusted reverse proxy", () => {
  expect(
    isSameOriginRequest(
      new Headers({
        origin: "https://device.example",
        host: "device.example",
        "x-forwarded-proto": "https",
      }),
      "http://localhost:3000/api/devices",
    ),
  ).toBe(true);
});
it("rejects missing, malformed and foreign origins", () => {
  for (const origin of [
    "",
    "null",
    "https://other.example",
    "https://device.example",
  ]) {
    expect(
      isSameOriginRequest(
        new Headers({ origin, host: "device.example" }),
        "http://localhost:3000/api/devices",
      ),
    ).toBe(false);
  }
});
