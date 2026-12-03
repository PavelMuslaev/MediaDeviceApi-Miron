import "server-only";
export function getApiBaseUrl(): string {
  const value = new URL(process.env.API_BASE_URL || "http://127.0.0.1:8000");
  if (
    !["http:", "https:"].includes(value.protocol) ||
    value.username ||
    value.password ||
    value.search ||
    value.hash
  )
    throw new Error(
      "API_BASE_URL must be an HTTP(S) URL without credentials, query or fragment.",
    );
  return value.toString().replace(/\/$/, "");
}
export function getSiteSettings() {
  return {
    writesEnabled: process.env.ENABLE_DEVICE_WRITES === "true",
    learningMode:
      process.env.LEARNING_MODE === "true" ||
      (process.env.LEARNING_MODE !== "false" &&
        process.env.NODE_ENV === "development"),
    developerName: process.env.LEARNING_DEVELOPER_NAME || "Мирон",
  };
}
