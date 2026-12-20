import Link from "next/link";
import { serverDeviceApi } from "@/lib/api/server";
import { ApiFailure } from "@/components/api-failure";
import { Filters, Pagination } from "@/components/selection";
import {
  pageSize,
  reviewQuery,
  reviewSort,
  type Params,
} from "@/lib/selection";
export async function DeviceReviews({
  id,
  params,
}: {
  id: number;
  params: Params;
}) {
  const query = reviewQuery(params);
  const path = "/devices/" + id;
  let reviews;
  try {
    reviews = await serverDeviceApi().reviews(id, query);
  } catch (err) {
    return (
      <ApiFailure
        message={
          err instanceof Error ? err.message : "Не удалось загрузить обзоры."
        }
      />
    );
  }
  return (
    <>
      <Filters path={path} query={query} fields={reviewSort} />
      {reviews.length === 0 && (
        <p className="notice">
          {query.q || query.offset
            ? "Обзоры не найдены."
            : "У устройства пока нет обзоров."}
        </p>
      )}
      {reviews.slice(0, pageSize).map((review) => (
        <div key={review.id} className="v1-row">
          <Link href={"/reviews/" + review.id}>{review.title} ↗</Link>
        </div>
      ))}
      <Pagination path={path} query={query} count={reviews.length} />
    </>
  );
}
