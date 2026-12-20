import Link from "next/link";
import { getSiteSettings } from "@/lib/server-config";
import { DeviceCatalog } from "@/features/devices/catalog";
import { Icon } from "@/components/icons";
export default async function Home() {
  const { writesEnabled } = getSiteSettings();
  return (
    <div className="page home-page">
      <div className="signal-topline">
        <span>
          <b>SIGNAL</b> / ТЕХНИКА С КОНТЕКСТОМ
        </span>
        <span>КАТАЛОГ + АВТОРСКИЕ ОБЗОРЫ</span>
      </div>
      <section className="welcome">
        <div>
          <p className="eyebrow">ЗНАТЬ, ЧТО ВНУТРИ</p>
          <h1>
            Техника
            <br />в деталях<span>.</span>
          </h1>
          <p className="welcome-description">
            Характеристики устройств. Опыт авторов.
            <br />
            Всё, что помогает разобраться в технике.
          </p>
        </div>
        <div className="start-panel">
          <form action="/devices" className="home-search">
            <label htmlFor="home-search">Что тебя интересует?</label>
            <div>
              <Icon name="search" />
              <input
                name="q"
                type="search"
                id="home-search"
                placeholder="Модель или производитель"
                required
                maxLength={200}
              />
              <button className="btn primary">
                Найти <Icon name="arrow" />
              </button>
            </div>
          </form>
          <div className="search-examples">
            <span>Например:</span>
            <Link href="/devices?q=Lenovo">Lenovo</Link>
            <Link href="/devices?q=Samsung">Samsung</Link>
            <Link href="/devices?q=ThinkPad">ThinkPad</Link>
          </div>
          <div className="start-paths">
            <Link href="/devices">
              <Icon name="devices" />
              <b>Найти устройство</b>
              <span>Модели и характеристики</span>
              <i>↗</i>
            </Link>
            <Link href="/reviews">
              <Icon name="edit" />
              <b>Читать обзоры</b>
              <span>По модели устройства</span>
              <i>↗</i>
            </Link>
          </div>
        </div>
      </section>
      <div className="quick-navigation">
        <Link href="/devices">
          Все устройства <span>↗</span>
        </Link>
        {writesEnabled && (
          <Link href="/devices/new">
            Добавить устройство <span>＋</span>
          </Link>
        )}
        <Link href="/profile">
          Личный кабинет <small>в разработке</small>
          <span>↗</span>
        </Link>
      </div>
      <div className="section-head">
        <div>
          <p className="eyebrow">ИЗУЧАТЬ / КАТАЛОГ</p>
          <h2>Есть на что посмотреть.</h2>
        </div>
        <Link className="text-link" href="/devices">
          Весь каталог <Icon name="arrow" />
        </Link>
      </div>
      <DeviceCatalog compact />
      <section className="journal-preview">
        <div>
          <p className="eyebrow">ОПЫТ / АВТОРСКИЕ МАТЕРИАЛЫ</p>
          <h2>За цифрами — опыт.</h2>
          <p>Выбери устройство и прочитай, как оно показало себя в работе.</p>
          <Link className="btn" href="/reviews">
            К обзорам <Icon name="arrow" />
          </Link>
        </div>
        <div className="journal-mark" aria-hidden="true">
          “
          <span>
            Сначала разобраться.
            <br />
            Потом выбрать.
          </span>
        </div>
      </section>
    </div>
  );
}
