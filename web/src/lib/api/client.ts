import createClient from "openapi-fetch";
import type { paths } from "./schema";
import type { Device, DeviceInput } from "../device-form";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields: Record<string, string> = {},
  ) {
    super(message);
    this.name = "ApiError";
  }
}
export function apiError(status: number, body: unknown): ApiError {
  const detail =
    body && typeof body === "object" && "detail" in body
      ? body.detail
      : undefined;
  const fields: Record<string, string> = {};
  if (Array.isArray(detail)) {
    for (const item of detail) {
      if (item && typeof item === "object" && Array.isArray(item.loc)) {
        const key = String(item.loc[1] ?? "form");
        fields[key] =
          typeof item.msg === "string" ? item.msg : "Проверь значение поля.";
      }
    }
  }
  const message =
    status === 404
      ? "Устройство не найдено."
      : status === 422
        ? "Проверь данные формы."
        : status === 403
          ? "Изменение устройств сейчас недоступно."
          : status >= 500
            ? "Сервер устройств временно недоступен. Попробуй ещё раз."
            : typeof detail === "string"
              ? detail
              : "Не удалось выполнить запрос.";
  return new ApiError(status, message, fields);
}
export function createDeviceApi(
  baseUrl: string,
  fetcher: typeof fetch = fetch,
) {
  const sdk = createClient<paths>({ baseUrl, fetch: fetcher });
  async function perform<T>(
    request: Promise<{ data?: T; error?: unknown; response: Response }>,
  ): Promise<T> {
    try {
      const result = await request;
      if (!result.response.ok)
        throw apiError(result.response.status, result.error);
      return result.data as T;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(
        0,
        "Не удалось связаться с сервером устройств. Проверь соединение и повтори запрос.",
      );
    }
  }
  return {
    list: (signal?: AbortSignal) =>
      perform<Device[]>(sdk.GET("/devices", { signal, cache: "no-store" })),
    get: (id: number, signal?: AbortSignal) =>
      perform<Device>(
        sdk.GET("/devices/{device_id}", {
          params: { path: { device_id: id } },
          signal,
          cache: "no-store",
        }),
      ),
    create: (body: DeviceInput) =>
      perform<Device>(sdk.POST("/devices", { body })),
    update: (id: number, body: Partial<DeviceInput>) =>
      perform<Device>(
        sdk.PATCH("/devices/{device_id}", {
          params: { path: { device_id: id } },
          body,
        }),
      ),
    remove: (id: number) =>
      perform<void>(
        sdk.DELETE("/devices/{device_id}", {
          params: { path: { device_id: id } },
        }),
      ),
  };
}
