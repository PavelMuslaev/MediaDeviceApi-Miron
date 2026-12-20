import type { DeviceQuery, ReviewQuery } from "./api/client";
export type Params = Record<string, string | string[] | undefined>;
export const pageSize = 10;
export const deviceSort = {
  id: "ID",
  manufacturer: "Производитель",
  model: "Модель",
  release_year: "Год выпуска",
};
export const reviewSort = { id: "ID", title: "Заголовок" };
function value(v: Params[string]) {
  return typeof v === "string" ? v.trim() || undefined : undefined;
}
function selection<T extends string>(
  params: Params,
  fields: Record<T, string>,
) {
  const offset = Number(params.offset);
  const sort = value(params.sort);
  return {
    q: value(params.q),
    sort: sort && Object.hasOwn(fields, sort) ? (sort as T) : ("id" as const),
    order: params.order === "desc" ? ("desc" as const) : ("asc" as const),
    offset: Number.isSafeInteger(offset) && offset > 0 ? offset : 0,
    // The API returns an array without a total. One extra item signals a next page.
    limit: pageSize + 1,
  };
}
export function deviceQuery(params: Params) {
  return {
    ...selection(params, deviceSort),
    category: value(params.category),
    manufacturer: value(params.manufacturer),
  } satisfies DeviceQuery;
}
export function reviewQuery(params: Params) {
  return selection(params, reviewSort) satisfies ReviewQuery;
}
