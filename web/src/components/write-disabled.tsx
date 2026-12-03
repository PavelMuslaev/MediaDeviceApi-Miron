import Link from "next/link";
export function WriteDisabled() {
  return (
    <div className="state-panel">
      <span className="eyebrow">ТОЛЬКО ЧТЕНИЕ</span>
      <h1>Редактирование отключено</h1>
      <p>
        На этом стенде можно просматривать устройства. Создание и изменение
        записей сейчас недоступны.
      </p>
      <Link className="btn primary" href="/devices">
        Открыть каталог ↗
      </Link>
    </div>
  );
}
