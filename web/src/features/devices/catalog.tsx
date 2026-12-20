import Link from "next/link";
import { serverDeviceApi } from "@/lib/api/server";
import { getSiteSettings } from "@/lib/server-config";
import { DeviceCard } from "@/components/device-card";
import { ApiFailure } from "@/components/api-failure";
import { Filters, Pagination } from "@/components/selection";
import {
  deviceQuery,
  deviceSort,
  pageSize,
  type Params,
} from "@/lib/selection";
export async function DeviceCatalog({
  params = {},
  compact = false,
  reviews = false,
}: {
  params?: Params;
  compact?: boolean;
  reviews?: boolean;
}) {
  const api = serverDeviceApi();
  const query = deviceQuery(params);
  const path = reviews ? "/reviews" : "/devices";
  const { writesEnabled } = getSiteSettings();
  const edit = params.mode === "edit" && writesEnabled;
  const [result, directory] = await Promise.allSettled([
    api.list(compact ? { limit: 3 } : query),
    api.categories(),
  ]);
  const categories = directory.status === "fulfilled" ? directory.value : [];
  const names = new Map(categories.map((c) => [c.id, c.name]));
  const items = result.status === "fulfilled" ? result.value : [];
  return (
    <>
      {edit && <p className="notice">Выбери устройство и нажми «Изменить».</p>}
      {!compact && (
        <Filters {...{ path, query, edit, categories }} fields={deviceSort} />
      )}
      {directory.status === "rejected" && (
        <ApiFailure message="Не удалось загрузить категории." />
      )}
      {result.status === "rejected" ? (
        <ApiFailure message={result.reason?.message} />
      ) : (
        <>
          {items.length ? (
            <div className="device-grid">
              {items.slice(0, compact ? 3 : pageSize).map((device) => (
                <DeviceCard
                  key={device.id}
                  device={device}
                  category={names.get(device.category_id)}
                  editable={writesEnabled && !reviews}
                  reviews={reviews}
                />
              ))}
            </div>
          ) : (
            <div className="state-panel">
              <h2>
                {query.category || query.manufacturer || query.q || query.offset
                  ? "Ничего не нашлось"
                  : "Пока ни одного устройства"}
              </h2>
              {writesEnabled && (
                <Link className="btn" href="/devices/new">
                  Добавить устройство ↗
                </Link>
              )}
            </div>
          )}
          {!compact && (
            <Pagination {...{ path, query, edit }} count={items.length} />
          )}
        </>
      )}
    </>
  );
}
