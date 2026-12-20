import Link from "next/link";
export default function NotFound() {
  return (
    <div className="page">
      <div className="state-panel">
        <p className="eyebrow">404 / НЕ НАШЛОСЬ</p>
        <h1>Здесь пока пусто.</h1>
        <p>Страница, обзор или устройство не найдены. Возможно, запись уже удалена.</p>
        <div className="btn-row">
          <Link className="btn primary" href="/devices">
            Каталог устройств ↗
          </Link>
          <Link className="btn" href="/">
            На главную
          </Link>
        </div>
      </div>
    </div>
  );
}
