"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef, useState, type FormEvent } from "react";
import { createDeviceApi, ApiError } from "@/lib/api/client";
import {
  changedDeviceFields,
  parseSpecRows,
  toSpecRows,
  type Device,
  type DeviceInput,
  type SpecRow,
} from "@/lib/device-form";
import { Icon } from "@/components/icons";
import styles from "./device-form.module.scss";
const api = createDeviceApi("/api");
export function DeviceForm({ device }: { device?: Device }) {
  const router = useRouter();
  const queries = useQueryClient();
  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: ({ signal }) => api.categories(signal),
    staleTime: 0,
  });
  const [selected, setSelected] = useState(String(device?.category_id ?? ""));
  const current = categories.data?.find((c) => String(c.id) === selected);
  const [rows, setRows] = useState<SpecRow[]>(() =>
    toSpecRows(device?.specifications ?? {}),
  );
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const errorBox = useRef<HTMLDivElement>(null);
  const inFlight = useRef(false);
  const sequence = useRef(0);
  const mutation = useMutation({
    mutationFn: async (input: DeviceInput) => {
      if (device) {
        const patch = changedDeviceFields(device, input);
        if (!Object.keys(patch).length) return device;
        return api.update(device.id, patch);
      }
      return api.create(input);
    },
  });
  function updateRow(id: string, values: Partial<SpecRow>) {
    setRows((old) => old.map((r) => (r.id === id ? { ...r, ...values } : r)));
  }
  function showError(
    message: string,
    fieldErrors: Record<string, string> = {},
  ) {
    setError(message);
    setFields(fieldErrors);
    requestAnimationFrame(() => errorBox.current?.focus());
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    setError("");
    setFields({});
    const data = new FormData(event.currentTarget);
    if (!current || !Number.isSafeInteger(current.id) || current.id < 1) {
      showError("Выбери категорию из списка.");
      return;
    }
    const manufacturer =
      String(data.get("manufacturer") ?? "").trim() ||
      device?.manufacturer ||
      "";
    const model = String(data.get("model") ?? "").trim() || device?.model || "";
    const yearInput = String(data.get("release_year") ?? "");
    const release_year = yearInput ? Number(yearInput) : device?.release_year;
    if (release_year === undefined) {
      showError("Укажи год выпуска.");
      return;
    }
    if (!manufacturer || !model) {
      showError("Производитель и модель не могут состоять из пробелов.");
      return;
    }
    if (
      release_year !== device?.release_year &&
      (!Number.isInteger(release_year) ||
        release_year < 1900 ||
        release_year > new Date().getFullYear())
    ) {
      showError("Проверь год выпуска.");
      return;
    }
    let specifications: DeviceInput["specifications"];
    try {
      specifications =
        device &&
        JSON.stringify(rows) ===
          JSON.stringify(toSpecRows(device.specifications))
          ? device.specifications
          : parseSpecRows(rows);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Проверь характеристики.");
      return;
    }
    inFlight.current = true;
    try {
      const saved = await mutation.mutateAsync({
        category_id: current.id,
        manufacturer,
        model,
        release_year,
        specifications,
      });
      await queries.invalidateQueries({ queryKey: ["devices"] });
      router.push(`/devices/${saved.id}?saved=1`);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError && err.status === 422)
        void categories.refetch();
      showError(
        err instanceof Error ? err.message : "Не удалось сохранить устройство.",
        err instanceof ApiError ? err.fields : {},
      );
      inFlight.current = false;
    }
  }
  return (
    <form className={styles.form} onSubmit={submit}>
      <p className="notice">
        {device
          ? "Меняй только нужные поля. Если очистить производителя, модель или год, их значения сохранятся."
          : "Поля со звёздочкой обязательны."}
      </p>
      <div
        ref={errorBox}
        tabIndex={-1}
        role="alert"
        className="form-error"
        hidden={!error}
      >
        {error}
        {Object.keys(fields).length > 0 && (
          <span> Исправь отмеченные поля и повтори сохранение.</span>
        )}
      </div>
      <fieldset disabled={mutation.isPending || mutation.isSuccess}>
        <legend className="sr-only">Данные устройства</legend>
        <div className={styles.grid}>
          <label>
            Производитель{!device && " *"}
            <input
              name="manufacturer"
              defaultValue={device?.manufacturer}
              required={!device}
              maxLength={100}
              autoComplete="off"
              aria-invalid={!!fields.manufacturer}
              aria-describedby={
                fields.manufacturer ? "manufacturer-error" : undefined
              }
            />
            {fields.manufacturer && (
              <small id="manufacturer-error" className="field-error">
                {fields.manufacturer}
              </small>
            )}
          </label>
          <label>
            Модель{!device && " *"}
            <input
              name="model"
              defaultValue={device?.model}
              required={!device}
              maxLength={150}
              autoComplete="off"
              aria-invalid={!!fields.model}
              aria-describedby={fields.model ? "model-error" : undefined}
            />
            {fields.model && (
              <small id="model-error" className="field-error">
                {fields.model}
              </small>
            )}
          </label>
          <label>
            Категория{!device && " *"}
            <select
              name="category_id"
              required
              value={current ? selected : ""}
              onChange={(e) => setSelected(e.target.value)}
              disabled={!categories.data?.length}
              aria-invalid={!!fields.category_id}
            >
              <option value="" disabled>
                {categories.isPending
                  ? "Загружаем категории…"
                  : "Выбери категорию"}
              </option>
              {categories.data?.map((c) => (
                <option value={c.id} key={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {fields.category_id && (
              <small className="field-error">{fields.category_id}</small>
            )}
            {categories.isSuccess && selected && !current && (
              <small>Категория недоступна. Выбери другую.</small>
            )}
          </label>
          <label>
            Год выпуска{!device && " *"}
            <input
              name="release_year"
              type="number"
              defaultValue={device?.release_year ?? new Date().getFullYear()}
              required={!device}
              min={device ? undefined : 1900}
              max={device ? undefined : new Date().getFullYear()}
              step={1}
              aria-invalid={!!fields.release_year}
              aria-describedby={fields.release_year ? "year-error" : undefined}
            />
            {fields.release_year && (
              <small id="year-error" className="field-error">
                {fields.release_year}
              </small>
            )}
          </label>
        </div>
        {categories.isError && (
          <p role="alert" className="form-error">
            {categories.error.message}{" "}
            <button
              type="button"
              className="btn"
              onClick={() => void categories.refetch()}
            >
              Повторить
            </button>
          </p>
        )}
        {categories.isSuccess && !categories.data.length && (
          <p className="notice">
            Сначала{" "}
            <Link href="/categories" className="text-link">
              создай категорию ↗
            </Link>
            , затем вернись к устройству.
          </p>
        )}
        <div className={styles.specHeading}>
          <div>
            <h2>Характеристики</h2>
            <p>Сохраняй числа числами. Для вложенных данных выбери JSON.</p>
          </div>
          <button
            className="btn"
            type="button"
            onClick={() =>
              setRows((old) => [
                ...old,
                {
                  id: `new-${++sequence.current}`,
                  key: "",
                  kind: "text",
                  value: "",
                },
              ])
            }
          >
            <Icon name="plus" />
            Добавить
          </button>
        </div>
        {rows.length ? (
          <div className={styles.rows}>
            {rows.map((row, index) => (
              <div className={styles.row} key={row.id}>
                <label>
                  Название
                  <input
                    aria-label={`Название характеристики ${index + 1}`}
                    value={row.key}
                    maxLength={100}
                    onChange={(e) => updateRow(row.id, { key: e.target.value })}
                  />
                </label>
                <label>
                  Тип
                  <select
                    aria-label={`Тип характеристики ${index + 1}`}
                    value={row.kind}
                    onChange={(e) => {
                      const kind = e.target.value as SpecRow["kind"];
                      updateRow(row.id, {
                        kind,
                        value: kind === "boolean" ? "true" : row.value,
                      });
                    }}
                  >
                    <option value="text">Текст</option>
                    <option value="number">Число</option>
                    <option value="boolean">Да / нет</option>
                    <option value="json">JSON</option>
                  </select>
                </label>
                <label className={styles.specValue}>
                  Значение
                  {row.kind === "boolean" ? (
                    <select
                      aria-label={`Значение характеристики ${index + 1}`}
                      value={row.value}
                      onChange={(e) =>
                        updateRow(row.id, { value: e.target.value })
                      }
                    >
                      <option value="true">Да</option>
                      <option value="false">Нет</option>
                    </select>
                  ) : row.kind === "json" ? (
                    <textarea
                      aria-label={`Значение характеристики ${index + 1}`}
                      value={row.value}
                      rows={3}
                      maxLength={20000}
                      spellCheck={false}
                      onChange={(e) =>
                        updateRow(row.id, { value: e.target.value })
                      }
                    />
                  ) : (
                    <input
                      aria-label={`Значение характеристики ${index + 1}`}
                      type="text"
                      inputMode={row.kind === "number" ? "decimal" : undefined}
                      value={row.value}
                      maxLength={2000}
                      onChange={(e) =>
                        updateRow(row.id, { value: e.target.value })
                      }
                    />
                  )}
                </label>
                <button
                  className="icon-btn"
                  type="button"
                  aria-label={`Удалить характеристику ${row.key || index + 1}`}
                  onClick={() =>
                    setRows((old) => old.filter((r) => r.id !== row.id))
                  }
                >
                  <Icon name="close" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.empty}>
            Можно сохранить устройство без характеристик и добавить их позже.
          </div>
        )}
        {fields.specifications && (
          <p className="field-error">{fields.specifications}</p>
        )}
        <div className={styles.actions}>
          <button
            className="btn primary"
            type="submit"
            disabled={!current || categories.isError}
          >
            {mutation.isPending
              ? "Сохраняем…"
              : mutation.isSuccess
                ? "Сохранено, открываем…"
                : device
                  ? "Сохранить изменения"
                  : "Создать устройство"}
            <Icon name="arrow" />
          </button>
          <Link
            className="btn"
            href={device ? `/devices/${device.id}` : "/devices"}
          >
            Отмена
          </Link>
        </div>
      </fieldset>
    </form>
  );
}
