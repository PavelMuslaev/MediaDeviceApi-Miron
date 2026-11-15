import type { Metadata } from "next";
import Link from "next/link";
import { getSiteSettings } from "@/lib/server-config";
import { DeviceForm } from "@/features/devices/device-form";
import { WriteDisabled } from "@/components/write-disabled";
export const metadata: Metadata = { title: "Добавить устройство" };
export default function NewDevice() {
  if (!getSiteSettings().writesEnabled)
    return (
      <div className="page">
        <WriteDisabled />
      </div>
    );
  return (
    <div className="page">
      <div className="breadcrumbs">
        <Link href="/devices">Устройства</Link>
        <span>/</span>
        <span>Добавить</span>
      </div>
      <div className="page-intro">
        <div>
          <p className="eyebrow">КАТАЛОГ / НОВАЯ ЗАПИСЬ</p>
          <h1>
            Добавить устройство<span>.</span>
          </h1>
          <p>Собери основные сведения и характеристики модели.</p>
        </div>
      </div>
      <DeviceForm />
    </div>
  );
}
