import { notFound } from "next/navigation";
import { resolvePlannedFeature } from "@/lib/features";
import { FeatureUnavailable } from "@/components/feature-unavailable";
export default async function PlannedDetail({
  params,
}: {
  params: Promise<{ section: string; parts: string[] }>;
}) {
  const feature = resolvePlannedFeature((await params).section);
  if (!feature) notFound();
  return <FeatureUnavailable feature={feature} />;
}
