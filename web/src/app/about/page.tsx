import Link from "next/link";
import { AvailableActions } from "@/components/available-actions";
import { getSiteSettings } from "@/lib/server-config";
export default function About() {
  return (
    <div className="page">
      <div className="page-intro">
        <div>
          <p className="eyebrow">MEDIA DEVICE / SIGNAL</p>
          <h1>
            Техника с контекстом<span>.</span>
          </h1>
          <p>
            Каталог устройств и авторские обзоры — от характеристик до опыта
            использования.
          </p>
        </div>
      </div>
      <div className="about-copy">
        <h2>Что уже можно сделать</h2>
        <p>
          Открыть каталог, найти устройство и посмотреть его характеристики. На
          учебном стенде с включённым редактированием можно создавать, изменять
          и удалять записи.
        </p>
        <h2>Что появится дальше</h2>
        <p>
          Категории, авторские обзоры, оценки, личный кабинет и модерация. У
          каждого раздела есть страница с пояснением и переходами к доступным
          действиям.
        </p>
        <Link className="text-link" href="/reviews">
          Заглянуть в будущий журнал ↗
        </Link>
      </div>
      <AvailableActions writesEnabled={getSiteSettings().writesEnabled} />
    </div>
  );
}
