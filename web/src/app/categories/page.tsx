"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, createDeviceApi, type Category } from "@/lib/api/client";
import { useSiteSettings } from "@/components/providers";
import { ApiFailure } from "@/components/api-failure";
const api = createDeviceApi("/api");
type Change =
  | { kind: "create"; name: string }
  | { kind: "rename"; id: number; name: string }
  | { kind: "delete"; id: number };
export default function Categories() {
  const { writesEnabled } = useSiteSettings();
  const router = useRouter();
  const client = useQueryClient();
  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: ({ signal }) => api.categories(signal),
    staleTime: 0,
  });
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const save = useMutation({
    mutationFn: async (change: Change) => {
      switch (change.kind) {
        case "create":
          return api.createCategory(change.name);
        case "rename":
          return api.renameCategory(change.id, change.name);
        case "delete":
          return api.deleteCategory(change.id);
      }
    },
    onSuccess: async (_, change) => {
      setMessage(
        change.kind === "delete"
          ? "Категория удалена."
          : change.kind === "create"
            ? "Категория создана."
            : "Название обновлено.",
      );
      setName("");
      setEditing(null);
      await client.invalidateQueries({ queryKey: ["categories"] });
      router.refresh();
    },
    onError: (err, change) => {
      if (err instanceof ApiError && err.status === 404) {
        setEditing(null);
        setName("");
        void categories.refetch();
      }
      setMessage(
        err instanceof ApiError && err.status === 409
          ? change.kind === "delete"
            ? "В категории есть устройства. Перенеси их в другую категорию перед удалением."
            : "Категория с таким кодом уже существует. Выбери другое название."
          : err instanceof ApiError && err.status === 422
            ? err.fields.name ||
              "Проверь название категории. Оно должно начинаться с буквы после транслитерации."
            : err.message,
      );
    },
  });
  function edit(category: Category | null) {
    setEditing(category);
    setName(category?.name ?? "");
    setMessage("");
    document.getElementById("category-name")?.focus();
  }
  return (
    <div className="page">
      <div className="breadcrumbs">
        <Link href="/devices">Устройства</Link>
        <span>/</span>Категории
      </div>
      <div className="page-intro">
        <div>
          <p className="eyebrow">СПРАВОЧНИК / SIGNAL</p>
          <h1>
            Категории<span>.</span>
          </h1>
          <p>Выбери категорию, чтобы открыть её устройства.</p>
        </div>
        {writesEnabled && !!categories.data?.length && (
          <Link className="btn primary" href="/devices/new">
            Добавить устройство ＋
          </Link>
        )}
      </div>
      {writesEnabled && (
        <form
          className="v1-controls"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim() || save.isPending) return;
            setMessage("");
            save.mutate(
              editing
                ? { kind: "rename", id: editing.id, name: name.trim() }
                : { kind: "create", name: name.trim() },
            );
          }}
        >
          <label>
            {editing ? "Новое название" : "Новая категория"}
            <input
              id="category-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={save.isPending}
              placeholder="Например, мониторы"
            />
          </label>
          <button
            className="btn primary"
            disabled={!name.trim() || save.isPending}
          >
            {editing ? "Сохранить" : "Создать категорию"}
          </button>
          {editing && (
            <button
              className="btn"
              type="button"
              disabled={save.isPending}
              onClick={() => edit(null)}
            >
              Отмена
            </button>
          )}
        </form>
      )}
      {message && (
        <p
          className={save.isError ? "form-error" : "notice"}
          role={save.isError ? "alert" : "status"}
        >
          {message}
        </p>
      )}
      {categories.isPending && <p role="status">Загружаем категории…</p>}
      {categories.isError && (
        <ApiFailure
          message={categories.error.message}
          fetching={categories.isFetching}
          onRetry={() => void categories.refetch()}
        />
      )}
      {categories.data?.length === 0 && (
        <p className="notice">
          Категорий пока нет. Для добавления устройств нужна хотя бы одна
          категория.
        </p>
      )}
      {categories.data?.map((c) => (
        <div className="v1-row" key={c.id}>
          <Link href={"/devices?category=" + encodeURIComponent(c.code)}>
            {c.name} ↗
          </Link>
          {writesEnabled && (
            <div className="btn-row">
              <button
                className="btn"
                disabled={save.isPending}
                onClick={() => edit(c)}
              >
                Переименовать
              </button>
              <button
                className="btn danger"
                disabled={save.isPending}
                onClick={() => {
                  if (window.confirm("Удалить категорию «" + c.name + "»?")) {
                    setMessage("");
                    save.mutate({ kind: "delete", id: c.id });
                  }
                }}
              >
                Удалить
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
