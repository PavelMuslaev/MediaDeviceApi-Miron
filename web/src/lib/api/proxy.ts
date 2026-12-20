import "server-only";
import { NextRequest } from "next/server";
import { getApiBaseUrl, getSiteSettings } from "../server-config";
import { isPositiveId } from "../device-values";
import { isSameOriginRequest } from "../request-policy";

async function readLimited(
  stream: ReadableStream<Uint8Array> | null,
  limit: number,
): Promise<Uint8Array> {
  if (!stream) return new Uint8Array();
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > limit) {
        await reader.cancel();
        throw new RangeError("Body too large");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const all = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    all.set(chunk, offset);
    offset += chunk.length;
  }
  return all;
}
const jsonError = (status: number, detail: string) =>
  Response.json(
    { detail },
    { status, headers: { "Cache-Control": "no-store" } },
  );
export async function proxyCatalogRequest(
  request: NextRequest,
  resource: "categories" | "devices",
  id?: string,
): Promise<Response> {
  if (id !== undefined && !isPositiveId(id))
    return jsonError(422, "Некорректный ID записи.");
  const write = request.method !== "GET";
  if (write && !getSiteSettings().writesEnabled)
    return jsonError(403, "Редактирование отключено для этого стенда.");
  if (write && !isSameOriginRequest(request.headers, request.url))
    return jsonError(403, "Запрос изменения должен поступить с этого сайта.");
  let body: string | undefined;
  if (["POST", "PATCH"].includes(request.method)) {
    if (
      !request.headers
        .get("content-type")
        ?.toLowerCase()
        .includes("application/json")
    )
      return jsonError(415, "Ожидается JSON.");
    try {
      body = new TextDecoder().decode(await readLimited(request.body, 65536));
      JSON.parse(body);
    } catch (error) {
      return jsonError(
        error instanceof RangeError ? 413 : 400,
        "Проверь формат и размер отправленных данных.",
      );
    }
  }
  try {
    const url = new URL(`${getApiBaseUrl()}/${resource}${id ? "/" + id : ""}`);
    if (!write && resource === "devices" && !id) {
      for (const key of [
        "q",
        "category",
        "manufacturer",
        "sort",
        "order",
        "limit",
        "offset",
      ]) {
        const value = request.nextUrl.searchParams.get(key);
        if (value !== null) url.searchParams.set(key, value);
      }
    }
    const upstream = await fetch(url, {
      method: request.method,
      body,
      headers: {
        Accept: "application/json",
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });
    if (upstream.status === 204)
      return new Response(null, {
        status: 204,
        headers: { "Cache-Control": "no-store" },
      });
    const bytes = await readLimited(upstream.body, 2 * 1024 * 1024);
    const text = new TextDecoder().decode(bytes);
    try {
      JSON.parse(text);
    } catch {
      return jsonError(502, "Сервер устройств вернул некорректный ответ.");
    }
    return new Response(text, {
      status: upstream.status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return jsonError(502, "Сервер устройств временно недоступен.");
  }
}
