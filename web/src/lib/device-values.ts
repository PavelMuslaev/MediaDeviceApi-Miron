export type JsonValue =
  string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };
export function formatSpecValue(value: unknown): string {
  if (value === null) return "Нет значения";
  if (typeof value === "boolean") return value ? "Да" : "Нет";
  if (typeof value === "string" || typeof value === "number")
    return String(value);
  return JSON.stringify(value) ?? "—";
}
const labels: Record<string, string> = {
  ram_gb: "Оперативная память, ГБ",
  storage_gb: "Накопитель, ГБ",
  screen_inches: "Диагональ, дюймы",
  battery_mah: "Батарея, мА·ч",
  processor: "Процессор",
};
export function specificationLabel(key: string): string {
  return Object.hasOwn(labels, key) ? labels[key] : key;
}
export function isPositiveId(value: string): boolean {
  return /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value));
}
