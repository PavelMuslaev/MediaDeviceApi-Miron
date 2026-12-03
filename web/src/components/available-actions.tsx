import Link from "next/link";
import { availableActions } from "@/lib/features";
import { Icon } from "./icons";
export function AvailableActions({
  writesEnabled,
}: {
  writesEnabled: boolean;
}) {
  return (
    <section className="available-section" aria-labelledby="available-title">
      <div className="section-head">
        <div>
          <span className="eyebrow">ДОСТУПНО УЖЕ СЕЙЧАС</span>
          <h2 id="available-title">Двигаемся дальше.</h2>
        </div>
        <p>Нужная функция может быть здесь.</p>
      </div>
      <div className="action-grid">
        {availableActions(writesEnabled).map((a) => (
          <Link className="action-card" href={a.href} key={a.title}>
            <Icon name={a.icon} />
            <h3>{a.title}</h3>
            <p>{a.description}</p>
            <span aria-hidden="true">↗</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
