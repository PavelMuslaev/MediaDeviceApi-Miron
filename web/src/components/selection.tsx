import Link from "next/link";
import { pageSize, type deviceQuery, type reviewQuery } from "@/lib/selection";
import type { Category } from "@/lib/api/client";
type Query = ReturnType<typeof deviceQuery> | ReturnType<typeof reviewQuery>;
type Props = { path: string; query: Query; edit?: boolean };
export function Filters({
  path,
  query,
  edit,
  fields,
  categories,
}: Props & { fields: Record<string, string>; categories?: Category[] }) {
  const category = "category" in query ? query.category : undefined;
  return (
    <form
      action={path + (categories ? "" : "#reviews")}
      className="v1-controls"
      key={JSON.stringify(query)}
    >
      {edit && <input type="hidden" name="mode" value="edit" />}
      <label>
        Поиск
        <input
          type="search"
          name="q"
          defaultValue={query.q}
          placeholder={categories ? "Модель или бренд" : "Заголовок или текст"}
        />
      </label>
      {categories && (
        <>
          <label>
            Категория
            <select name="category" defaultValue={category ?? ""}>
              <option value="">Все категории</option>
              {category && !categories.some((c) => c.code === category) && (
                <option value={category}>{category}</option>
              )}
              {categories.map((c) => (
                <option key={c.id} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Производитель
            <input
              name="manufacturer"
              defaultValue={"manufacturer" in query ? query.manufacturer : ""}
              placeholder="Например, Lenovo"
            />
          </label>
        </>
      )}
      <label>
        Сортировка
        <select name="sort" defaultValue={query.sort}>
          {Object.entries(fields).map(([v, label]) => (
            <option key={v} value={v}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Порядок
        <select name="order" defaultValue={query.order}>
          <option value="asc">По возрастанию</option>
          <option value="desc">По убыванию</option>
        </select>
      </label>
      <button className="btn primary">Применить</button>
      <Link
        className="btn"
        href={path + (edit ? "?mode=edit" : categories ? "" : "#reviews")}
      >
        Сбросить
      </Link>
    </form>
  );
}
export function Pagination({
  path,
  query,
  edit,
  count,
}: Props & { count: number }) {
  if (!query.offset && count <= pageSize) return null;
  function href(offset: number) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query))
      if (value && key !== "limit" && key !== "offset")
        params.set(key, String(value));
    if (edit) params.set("mode", "edit");
    params.set("offset", String(offset));
    return path + "?" + params + ("category" in query ? "" : "#reviews");
  }
  return (
    <nav className="pagination" aria-label="Страницы">
      {query.offset > 0 && (
        <Link className="btn" href={href(Math.max(0, query.offset - pageSize))}>
          Назад
        </Link>
      )}
      <span>Страница {Math.floor(query.offset / pageSize) + 1}</span>
      {count > pageSize && (
        <Link className="btn" href={href(query.offset + pageSize)}>
          Дальше
        </Link>
      )}
    </nav>
  );
}
