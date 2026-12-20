import { describe, it, expect } from "vitest";
import {
  parseSpecRows,
  toSpecRows,
  changedDeviceFields,
  type Device,
} from "./device-form";
import { formatSpecValue, isPositiveId } from "./device-values";
const device: Device = {
  id: 1,
  category_id: 2,
  manufacturer: "Lenovo",
  model: "T14",
  release_year: 2024,
  specifications: {
    ram_gb: 16,
    zero: 0,
    available: false,
    ports: ["USB-C"],
    nested: { a: 1 },
    empty: null,
    description: "hello",
  },
};
describe("JSON specifications and PATCH contract", () => {
  it("preserves numbers, zero, false, null, arrays and objects through editing", () =>
    expect(parseSpecRows(toSpecRows(device.specifications))).toEqual(
      device.specifications,
    ));
  it("includes only changed fields in PATCH", () =>
    expect(
      changedDeviceFields(device, {
        category_id: 2,
        manufacturer: "Lenovo",
        model: "T14 Gen 5",
        release_year: 2024,
        specifications: device.specifications,
      }),
    ).toEqual({ model: "T14 Gen 5" }));
  it("sends an explicit empty object to clear specifications", () =>
    expect(
      changedDeviceFields(device, {
        category_id: 2,
        manufacturer: "Lenovo",
        model: "T14",
        release_year: 2024,
        specifications: {},
      }),
    ).toEqual({ specifications: {} }));
  it("does not send unchanged fields or service nulls", () =>
    expect(changedDeviceFields(device, device)).toEqual({}));
  it("rejects duplicate keys instead of silently losing data", () =>
    expect(() =>
      parseSpecRows([
        { id: "a", key: "ram", kind: "number", value: "16" },
        { id: "b", key: " ram ", kind: "number", value: "32" },
      ]),
    ).toThrow("повторяется"));
  it("rejects invalid JSON and non-finite numbers", () => {
    expect(() =>
      parseSpecRows([{ id: "a", key: "x", kind: "json", value: "{oops" }]),
    ).toThrow("JSON");
    expect(() =>
      parseSpecRows([{ id: "a", key: "x", kind: "number", value: "Infinity" }]),
    ).toThrow("число");
  });
  it("stores prototype-like keys as ordinary own properties", () => {
    const value = parseSpecRows([
      { id: "a", key: "__proto__", kind: "json", value: '{"admin":true}' },
    ]);
    expect(Object.hasOwn(value, "__proto__")).toBe(true);
    expect(({} as { admin?: boolean }).admin).toBeUndefined();
  });
  it("renders zero and false without dropping values", () => {
    expect(formatSpecValue(0)).toBe("0");
    expect(formatSpecValue(false)).toBe("Нет");
    expect(formatSpecValue({ ram: 16 })).toBe('{"ram":16}');
  });
  it("accepts only positive safe integer device IDs", () => {
    for (const id of ["0", "-1", "abc", "1.5", "01", "9007199254740992"])
      expect(isPositiveId(id)).toBe(false);
    expect(isPositiveId("123")).toBe(true);
  });
});

it("sends a numeric category alone when it changes", () => {
  expect(changedDeviceFields(device, { ...device, category_id: 3 })).toEqual({
    category_id: 3,
  });
});
