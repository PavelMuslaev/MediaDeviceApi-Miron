import createClient from "openapi-fetch";
import type { paths, components } from "./schema";
import type { Device, DeviceInput } from "../device-form";

export type Category = components["schemas"]["CategoryRead"];
export type Review = components["schemas"]["Review"];
export type DeviceQuery = NonNullable<
  paths["/devices"]["get"]["parameters"]["query"]
>;
export type ReviewQuery = NonNullable<
  paths["/devices/{device_id}/reviews"]["get"]["parameters"]["query"]
>;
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
      ? "Запись не найдена. Возможно, её уже удалили."
      : status === 409
        ? typeof detail === "string"
          ? detail
          : "Изменение невозможно из-за связанных записей."
        : status === 422
          ? typeof detail === "string"
            ? detail
            : "Проверь введённые данные."
          : status === 403
            ? "Редактирование сейчас недоступно."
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
      if (result.response.status !== 204 && result.data == null)
        throw new ApiError(
          502,
          "Сервер не вернул данные. Проверь доступность API v1.",
        );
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
    list: (query: DeviceQuery = {}, signal?: AbortSignal) =>
      perform<Device[]>(
        sdk.GET("/devices", { params: { query }, signal, cache: "no-store" }),
      ),
    categories: (signal?: AbortSignal) =>
      perform<Category[]>(
        sdk.GET("/categories", { signal, cache: "no-store" }),
      ),
    createCategory: (name: string) =>
      perform<Category>(sdk.POST("/categories", { body: { name } })),
    renameCategory: (category_id: number, name: string) =>
      perform<Category>(
        sdk.PATCH("/categories/{category_id}", {
          params: { path: { category_id } },
          body: { name },
        }),
      ),
    deleteCategory: (category_id: number) =>
      perform<void>(
        sdk.DELETE("/categories/{category_id}", {
          params: { path: { category_id } },
        }),
      ),
    reviews: (device_id: number, query: ReviewQuery = {}) =>
      perform<Review[]>(
        sdk.GET("/devices/{device_id}/reviews", {
          params: { path: { device_id }, query },
          cache: "no-store",
        }),
      ),
    review: (review_id: number) =>
      perform<Review>(
        sdk.GET("/reviews/{review_id}", {
          params: { path: { review_id } },
          cache: "no-store",
        }),
      ),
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
