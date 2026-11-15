import { it, expect } from "vitest";
import { createDeviceApi, ApiError } from "./client";
it("handles successful DELETE 204 without parsing a JSON body", async () => {
  const api = createDeviceApi(
    "http://test.local",
    async () => new Response(null, { status: 204 }),
  );
  await expect(api.remove(1)).resolves.toBeUndefined();
});
it("keeps 404 distinct from an unimplemented feature", async () => {
  const api = createDeviceApi("http://test.local", async () =>
    Response.json({ detail: "missing" }, { status: 404 }),
  );
  await expect(api.get(99)).rejects.toMatchObject({ status: 404 });
});
it("returns field errors from FastAPI 422", async () => {
  const api = createDeviceApi("http://test.local", async () =>
    Response.json(
      { detail: [{ loc: ["body", "release_year"], msg: "Too small" }] },
      { status: 422 },
    ),
  );
  await expect(
    api.create({
      manufacturer: "A",
      model: "B",
      release_year: 1,
      specifications: {},
    }),
  ).rejects.toMatchObject({
    status: 422,
    fields: { release_year: "Too small" },
  });
});
it("sends PATCH without adding omitted fields", async () => {
  let body = "";
  const api = createDeviceApi("http://test.local", async (input) => {
    body = await (input as Request).text();
    return Response.json({
      id: 1,
      manufacturer: "A",
      model: "B",
      release_year: 2024,
      specifications: {},
    });
  });
  await api.update(1, { model: "B" });
  expect(JSON.parse(body)).toEqual({ model: "B" });
});
it("turns network failures into a retryable connection error", async () => {
  const api = createDeviceApi("http://test.local", async () => {
    throw new TypeError("offline");
  });
  await expect(api.list()).rejects.toBeInstanceOf(ApiError);
  await expect(api.list()).rejects.toMatchObject({ status: 0 });
});
