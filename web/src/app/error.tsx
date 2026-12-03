"use client";
import { ApiFailure } from "@/components/api-failure";
export default function ErrorPage({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="page">
      <ApiFailure
        message="Не удалось открыть этот раздел. Попробуй ещё раз."
        onRetry={reset}
      />
    </div>
  );
}
