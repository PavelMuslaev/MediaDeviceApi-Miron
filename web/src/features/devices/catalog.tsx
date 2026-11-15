"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { createDeviceApi } from "@/lib/api/client";
import type { Device } from "@/lib/device-form";
import { DeviceCard } from "@/components/device-card";
import { ApiFailure } from "@/components/api-failure";
import { useSiteSettings } from "@/components/providers";
import { Icon } from "@/components/icons";
const api = createDeviceApi("/api");
export function DeviceCatalog({
  initialData,
  initialError,
  initialQuery = "",
  compact = false,
  editMode = false,
}: {
  initialData?: Device[];
  initialError?: string;
  initialQuery?: string;
  compact?: boolean;
  editMode?: boolean;
}) {
  const { writesEnabled } = useSiteSettings();
  const [q, setQ] = useState(initialQuery);
  const [brand, setBrand] = useState("");
  const [page, setPage] = useState(1);
  const query = useQuery({
    queryKey: ["devices"],
    queryFn: ({ signal }) => api.list(signal),
    initialData,
  });
  if (query.isPending && !initialError)
    return (
      <div className="skeleton-grid" role="status">
        <span className="sr-only">Загружаем устройства…</span>
        {[1, 2, 3].map((i) => (
          <div className="skeleton" key={i} />
        ))}
      </div>
    );
  if (query.error || (!query.data && initialError))
    return (
      <ApiFailure
        message={query.error?.message || initialError}
        onRetry={() => {
          void query.refetch();
        }}
        fetching={query.isFetching}
      />
    );
  const items = query.data ?? [];
  const brands = [...new Set(items.map((d) => d.manufacturer))].sort();
  const needle = q.trim().toLocaleLowerCase("ru-RU");
  const filtered = items.filter(
    (d) =>
      (!brand || d.manufacturer === brand) &&
      `${d.manufacturer} ${d.model} ${d.release_year} ${JSON.stringify(d.specifications)}`
        .toLocaleLowerCase("ru-RU")
        .includes(needle),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / 9));
  const safePage = Math.min(page, pages);
  const visible = compact
    ? items.slice(0, 3)
    : filtered.slice((safePage - 1) * 9, safePage * 9);
  return (
    <>
      {editMode && (
        <p className="notice">Выбери устройство и нажми «Изменить».</p>
      )}
      {!compact && (
        <div className="catalog-toolbar">
          <form action="/devices" className="catalog-search">
            <label className="sr-only" htmlFor="catalog-q">
              Поиск устройств
            </label>
            <Icon name="search" />
            <input
              id="catalog-q"
              type="search"
              name="q"
              placeholder="Модель, производитель, характеристика"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              maxLength={200}
            />
            <button className="btn" type="submit">
              Найти
            </button>
          </form>
          <label className="brand-filter">
            <span className="sr-only">Производитель</span>
            <select
              value={brand}
              onChange={(e) => {
                setBrand(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Все производители</option>
              {brands.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </label>
          <button
            className="icon-btn"
            aria-label="Обновить каталог"
            disabled={query.isFetching}
            onClick={() => {
              void query.refetch();
            }}
          >
            <span aria-hidden="true">↻</span>
          </button>
        </div>
      )}
      {!compact && (
        <p className="result-count" role="status">
          Найдено: {filtered.length}
          {q.trim() ? ` по запросу «${q.trim()}»` : ""}
        </p>
      )}
      {visible.length ? (
        <div className="device-grid">
          {visible.map((d) => (
            <DeviceCard key={d.id} device={d} editable={writesEnabled} />
          ))}
        </div>
      ) : (
        <div className="state-panel">
          <span className="state-symbol" aria-hidden="true">
            ＋
          </span>
          <h2>
            {items.length ? "Ничего не нашлось" : "Пока ни одного устройства"}
          </h2>
          <p>
            {items.length
              ? "Попробуй другую модель или сбрось фильтры."
              : "Каталог начнётся с первой добавленной модели."}
          </p>
          <div className="btn-row">
            {items.length ? (
              <button
                className="btn"
                onClick={() => {
                  setQ("");
                  setBrand("");
                  setPage(1);
                }}
              >
                Сбросить фильтры
              </button>
            ) : (
              writesEnabled && (
                <Link className="btn primary" href="/devices/new">
                  Добавить устройство ↗
                </Link>
              )
            )}
          </div>
        </div>
      )}
      {!compact && pages > 1 && (
        <nav className="pagination" aria-label="Страницы каталога">
          <button
            className="btn"
            disabled={safePage === 1}
            onClick={() => setPage(safePage - 1)}
          >
            Назад
          </button>
          <span aria-live="polite">
            {safePage} / {pages}
          </span>
          <button
            className="btn"
            disabled={safePage === pages}
            onClick={() => setPage(safePage + 1)}
          >
            Дальше
          </button>
        </nav>
      )}
    </>
  );
}
