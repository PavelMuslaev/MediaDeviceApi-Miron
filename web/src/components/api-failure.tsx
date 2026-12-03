"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
export function ApiFailure({
  message = "Не удалось получить данные устройств.",
  onRetry,
  fetching = false,
}: {
  message?: string;
  onRetry?: () => void;
  fetching?: boolean;
}) {
  const router = useRouter();
  return (
    <div className="state-panel error-state" role="alert">
      <span className="state-symbol" aria-hidden="true">
        !
      </span>
      <h2>Не получилось загрузить данные</h2>
      <p>{message}</p>
      <p className="muted small">Остальные разделы сайта доступны.</p>
      <div className="btn-row">
        <button
          className="btn primary"
          onClick={onRetry ?? (() => router.refresh())}
          disabled={fetching}
        >
          {fetching ? "Подключаемся…" : "Повторить"}
        </button>
        <Link className="btn" href="/">
          На главную
        </Link>
      </div>
    </div>
  );
}
