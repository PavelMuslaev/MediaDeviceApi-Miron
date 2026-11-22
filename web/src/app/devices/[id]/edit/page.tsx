import Link from "next/link";
import { notFound } from "next/navigation";
import { serverDeviceApi } from "@/lib/api/server";
import { ApiError } from "@/lib/api/client";
import { getSiteSettings } from "@/lib/server-config";
import { isPositiveId } from "@/lib/device-values";
import { DeviceForm } from "@/features/devices/device-form";
import { ApiFailure } from "@/components/api-failure";
import { WriteDisabled } from "@/components/write-disabled";
export default async function EditDevice({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!getSiteSettings().writesEnabled)
    return (
      <div className="page">
        <WriteDisabled />
      </div>
    );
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
  return (
    <div className="page">
      <div className="breadcrumbs">
        <Link href="/devices">Устройства</Link>
        <span>/</span>
        <Link href={`/devices/${id}`}>{device.model}</Link>
        <span>/</span>
        <span>Редактирование</span>
      </div>
      <div className="page-intro">
        <div>
          <p className="eyebrow">КАТАЛОГ / ИЗМЕНЕНИЕ</p>
          <h1>
            Редактировать устройство<span>.</span>
          </h1>
          <p>
            {device.manufacturer} {device.model}
          </p>
        </div>
      </div>
      <DeviceForm device={device} />
    </div>
  );
}
