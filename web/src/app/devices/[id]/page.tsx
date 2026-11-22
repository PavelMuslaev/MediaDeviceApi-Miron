import Link from "next/link";
import { notFound } from "next/navigation";
import { serverDeviceApi } from "@/lib/api/server";
import { ApiError } from "@/lib/api/client";
import { getSiteSettings } from "@/lib/server-config";
import {
  formatSpecValue,
  isPositiveId,
  specificationLabel,
} from "@/lib/device-values";
import { ApiFailure } from "@/components/api-failure";
import { DeleteDevice } from "@/features/devices/delete-device";
import { SuccessMessage } from "@/components/success-message";
export default async function DevicePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  if (!isPositiveId(id)) notFound();
  let device;
  try {
    device = await serverDeviceApi().get(Number(id));
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    return (
      <div className="page">
        <ApiFailure message={err instanceof Error ? err.message : undefined} />
      </div>
    );
  }
  const { writesEnabled } = getSiteSettings();
  const saved = (await searchParams).saved === "1";
  return (
    <div className="page">
      <div className="breadcrumbs">
        <Link href="/devices">Устройства</Link>
        <span>/</span>
        <span>{device.model}</span>
      </div>
      {saved && <SuccessMessage message="Устройство сохранено." />}
      <section className="device-detail">
        <div className="device-detail-media">
          <img
            src="/signal/device.svg"
            alt="Иллюстрация устройства"
            width="640"
            height="420"
          />
          <span>ИЛЛЮСТРАЦИЯ / MEDIA DEVICE</span>
        </div>
        <div>
          <p className="eyebrow">
            {device.manufacturer} / {device.release_year}
          </p>
          <h1>{device.model}</h1>
          <p className="device-id">Устройство № {device.id}</p>
          <dl className="spec-list detail-specs">
            {Object.entries(device.specifications).map(([k, v]) => (
              <div key={k}>
                <dt>{specificationLabel(k)}</dt>
                <dd>{formatSpecValue(v)}</dd>
              </div>
            ))}
          </dl>
          {!Object.keys(device.specifications).length && (
            <p className="muted">Характеристики пока не заполнены.</p>
          )}
          {writesEnabled && (
            <div className="btn-row detail-actions">
              <Link href={`/devices/${id}/edit`} className="btn primary">
                Изменить устройство ↗
              </Link>
              <DeleteDevice device={device} />
            </div>
          )}
        </div>
      </section>
      <section className="related-section">
        <div>
          <p className="eyebrow">ОПЫТ / ЖУРНАЛ</p>
          <h2>А как это в жизни?</h2>
          <p>
            Раздел обзоров ещё разрабатывается. Каталог устройств уже доступен.
          </p>
        </div>
        <Link href="/reviews" className="btn">
          Перейти к обзорам ↗
        </Link>
      </section>
    </div>
  );
}
