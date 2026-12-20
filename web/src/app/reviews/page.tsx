import { DeviceCatalog } from "@/features/devices/catalog";
import type { Params } from "@/lib/selection";
export default async function Reviews({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  return (
    <div className="page">
      <div className="page-intro">
        <div>
          <p className="eyebrow">ОПЫТ / ЖУРНАЛ</p>
          <h1>
            Обзоры<span>.</span>
          </h1>
          <p>Выбери модель, чтобы перейти к её обзорам.</p>
        </div>
      </div>
      <DeviceCatalog reviews params={await searchParams} />
    </div>
  );
}
