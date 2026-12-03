import "server-only";
import { createDeviceApi } from "./client";
import { getApiBaseUrl } from "../server-config";
export function serverDeviceApi() {
  return createDeviceApi(getApiBaseUrl(), (input, init) =>
    fetch(input, {
      ...init,
      cache: "no-store",
      signal: init?.signal ?? AbortSignal.timeout(5000),
      redirect: "error",
    }),
  );
}
