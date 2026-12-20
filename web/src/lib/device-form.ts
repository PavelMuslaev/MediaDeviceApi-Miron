import type { components } from "./api/schema";
export type Device = components["schemas"]["DeviceRead"];
export type DeviceInput = components["schemas"]["DeviceCreate"];
export type SpecRow = {
  id: string;
  key: string;
  kind: "text" | "number" | "boolean" | "json";
  value: string;
};
export function toSpecRows(specs: Device["specifications"]): SpecRow[] {
  return Object.entries(specs ?? {}).map(([key, value], i) => ({
    id: `saved-${i}`,
    key,
    kind:
      typeof value === "string"
        ? "text"
        : typeof value === "number"
          ? "number"
          : typeof value === "boolean"
            ? "boolean"
            : "json",
    value: typeof value === "string" ? value : JSON.stringify(value),
  }));
}
export function parseSpecRows(rows: SpecRow[]): Record<string, unknown> {
  const keys = new Set<string>();
  const entries: [string, unknown][] = [];
  for (const row of rows) {
    const key = row.key.trim();
    if (!key)
      throw new Error(
        "Укажи название каждой характеристики или удали пустую строку.",
      );
    if (keys.has(key)) throw new Error(`Характеристика «${key}» повторяется.`);
    keys.add(key);
    let value: unknown;
    if (row.kind === "text") value = row.value;
    else if (row.kind === "number") {
      value = Number(row.value);
      if (!row.value.trim() || !Number.isFinite(value))
        throw new Error(`«${key}»: введи конечное число.`);
    } else if (row.kind === "boolean") {
      if (!["true", "false"].includes(row.value))
        throw new Error(`«${key}»: выбери да или нет.`);
      value = row.value === "true";
    } else {
      try {
        value = JSON.parse(row.value);
      } catch {
        throw new Error(`«${key}»: проверь формат JSON.`);
      }
    }
    entries.push([key, value]);
  }
  return Object.fromEntries(entries);
}
export function changedDeviceFields(
  original: Device,
  next: DeviceInput,
): Partial<DeviceInput> {
  const keys = [
    "manufacturer",
    "category_id",
    "model",
    "release_year",
    "specifications",
  ] as const;
  return Object.fromEntries(
    keys
      .filter(
        (key) => JSON.stringify(original[key]) !== JSON.stringify(next[key]),
      )
      .map((key) => [key, next[key]]),
  );
}
