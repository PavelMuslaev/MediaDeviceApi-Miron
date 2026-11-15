import { notFound } from "next/navigation";
import { resolvePlannedFeature } from "@/lib/features";
import { FeatureUnavailable } from "@/components/feature-unavailable";
export default async function PlannedSection({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const feature = resolvePlannedFeature((await params).section);
  if (!feature) notFound();
  return <FeatureUnavailable feature={feature} />;
}
