import type { PlannedFeature } from "@/lib/features";
import { plannedFeatures } from "@/lib/features";
import { getSiteSettings } from "@/lib/server-config";
import { AvailableActions } from "./available-actions";
import styles from "./feature-unavailable.module.scss";
export function FeatureUnavailable({ feature }: { feature: PlannedFeature }) {
  const config = plannedFeatures[feature];
  const settings = getSiteSettings();
  return (
    <div className="page">
      <div className="breadcrumbs">
        <a href="/">Главная</a>
        <span>/</span>
        <span>{config.title}</span>
      </div>
      <section className={styles.hero} aria-labelledby="feature-title">
        <div className={styles.copy}>
          <span className={styles.status}>
            <i />
            Раздел в разработке
          </span>
          <p className="eyebrow">{config.tag} / MEDIA DEVICE</p>
          <h1 id="feature-title">
            Здесь ещё
            <br />
            работаем<span>.</span>
          </h1>
          <p className={styles.description}>{config.description}</p>
          <div className={styles.joke}>
            <span aria-hidden="true">↗</span>
            <p>
              {settings.learningMode
                ? `${settings.developerName} дописывает backend. Кот осуществляет технический надзор.`
                : "Команда готовит новые возможности. Кот контролирует сроки."}
            </p>
          </div>
          <p className={styles.hint}>
            Устройства уже доступны. Продолжай знакомство с каталогом или выбери
            действие ниже.
          </p>
        </div>
        <figure className={styles.art}>
          <img
            src="/signal/work-cat.webp"
            width="1254"
            height="1254"
            alt="Невозмутимый рыжий кот в красной каске проверяет ноутбук"
            fetchPriority="high"
          />
          <figcaption>
            <span>ОТДЕЛ ТЕХНИЧЕСКОГО НАДЗОРА</span>
            <b>Всё под лапой.</b>
          </figcaption>
        </figure>
      </section>
      <AvailableActions writesEnabled={settings.writesEnabled} />
    </div>
  );
}
