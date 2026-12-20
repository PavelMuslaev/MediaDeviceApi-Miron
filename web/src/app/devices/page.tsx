import type { Metadata } from "next";
import Link from "next/link";
import { getSiteSettings } from "@/lib/server-config";
import { DeviceCatalog } from "@/features/devices/catalog";
import { SuccessMessage } from "@/components/success-message";
export const metadata: Metadata = { title: "Устройства" };
export default async function DevicesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return (
    <div className="page">
      <div className="breadcrumbs">
        <Link href="/">Главная</Link>
        <span>/</span>
        <span>Устройства</span>
      </div>
      <div className="page-intro">
        <div>
          <p className="eyebrow">ИЗУЧАТЬ / КАТАЛОГ</p>
          <h1>
            Устройства<span>.</span>
          </h1>
          <p>Начни с характеристик. Найди свою модель.</p>
        </div>
        {getSiteSettings().writesEnabled && (
          <Link className="btn primary" href="/devices/new">
            Добавить устройство ＋
          </Link>
        )}
      </div>
      {params.deleted === "1" && (
        <SuccessMessage message="Устройство удалено." />
      )}
      <DeviceCatalog params={params} />
    </div>
  );
}
