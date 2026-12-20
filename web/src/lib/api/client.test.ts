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
      category_id: 1,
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
      category_id: 1,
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

it("sends only names on category writes and preserves a conflict", async () => {
  const calls: Request[] = [];
  const api = createDeviceApi("http://test.local", async (input) => {
    const req = input as Request;
    calls.push(req);
    if (req.method === "DELETE")
      return Response.json({ detail: "Есть устройства" }, { status: 409 });
    return Response.json({ id: 5, name: "Игры", code: "igry" });
  });
  await api.createCategory("Игры");
  await api.renameCategory(5, "Игровые");
  await expect(api.deleteCategory(5)).rejects.toMatchObject({ status: 409 });
  expect(calls.map((r) => [r.method, new URL(r.url).pathname])).toEqual([
    ["POST", "/categories"],
    ["PATCH", "/categories/5"],
    ["DELETE", "/categories/5"],
  ]);
  expect(await calls[0].json()).toEqual({ name: "Игры" });
  expect(await calls[1].json()).toEqual({ name: "Игровые" });
});
it("passes selection parameters to the correct server resources", async () => {
  const paths: string[] = [];
  const api = createDeviceApi("http://test.local", async (input) => {
    paths.push((input as Request).url);
    return Response.json([]);
  });
  await api.list({
    category: "noutbuki",
    manufacturer: "Lenovo",
    sort: "release_year",
    order: "desc",
    limit: 10,
    offset: 0,
  });
  await api.reviews(7, { q: "OLED", sort: "title" });
  expect(paths).toEqual([
    "http://test.local/devices?category=noutbuki&manufacturer=Lenovo&sort=release_year&order=desc&limit=10&offset=0",
    "http://test.local/devices/7/reviews?q=OLED&sort=title",
  ]);
});
