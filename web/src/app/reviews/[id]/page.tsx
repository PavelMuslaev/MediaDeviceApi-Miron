import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiError } from "@/lib/api/client";
import { serverDeviceApi } from "@/lib/api/server";
import { isPositiveId } from "@/lib/device-values";
import { ApiFailure } from "@/components/api-failure";
export default async function ReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isPositiveId(id)) notFound();
  let review;
  try {
    review = await serverDeviceApi().review(Number(id));
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    return (
      <div className="page">
        <ApiFailure
          message={error instanceof Error ? error.message : undefined}
        />
      </div>
    );
  }
  return (
    <article className="page">
      <div className="breadcrumbs">
        <Link href="/reviews">Обзоры</Link>
        <span>/</span>
        <Link href={"/devices/" + review.device_id + "#reviews"}>
          Все обзоры устройства
        </Link>
      </div>
      <div className="page-intro">
        <h1>{review.title}</h1>
      </div>
      <p className="v1-content">{review.content}</p>
      <Link className="btn" href={"/devices/" + review.device_id}>
        К устройству ↗
      </Link>
    </article>
  );
}
