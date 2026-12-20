import Link from "next/link";
import type { Device } from "@/lib/device-form";
import { formatSpecValue, specificationLabel } from "@/lib/device-values";
export function DeviceCard({
  device,
  reviews = false,
  category,
  editable = false,
}: {
  reviews?: boolean;
  category?: string;
  device: Device;
  editable?: boolean;
}) {
  return (
    <article className="device-card">
      <Link
        className="device-media"
        href={`/devices/${device.id}${reviews ? "#reviews" : ""}`}
        aria-label={`Открыть ${device.manufacturer} ${device.model}`}
      >
        <img
          src="/signal/device.svg"
          width="640"
          height="420"
          alt="Иллюстрация устройства"
          loading="lazy"
        />
      </Link>
      <div className="device-card-body">
        <span className="device-brand">
          {device.manufacturer}
          <span> / {device.release_year}</span>
        </span>
        <h3>
          <Link href={`/devices/${device.id}${reviews ? "#reviews" : ""}`}>
            {device.model}
          </Link>
        </h3>
        <p className="muted small">{category ?? "Категория недоступна"}</p>
        <dl className="spec-list">
          {Object.entries(device.specifications)
            .slice(0, 3)
            .map(([k, v]) => (
              <div key={k}>
                <dt>{specificationLabel(k)}</dt>
                <dd>{formatSpecValue(v)}</dd>
              </div>
            ))}
        </dl>
        {!Object.keys(device.specifications).length && (
          <p className="muted small">Характеристики пока не заполнены</p>
        )}
        <div className="device-card-foot">
          <Link href={`/devices/${device.id}${reviews ? "#reviews" : ""}`}>
            {reviews ? "К обзорам" : "Характеристики"} <span>↗</span>
          </Link>
          {editable && (
            <Link href={`/devices/${device.id}/edit`}>Изменить</Link>
          )}
        </div>
      </div>
    </article>
  );
}
