import type { PlannedFeature } from "@/lib/features";
import { plannedFeatures, featureMemeCaption } from "@/lib/features";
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
          <p className={styles.hint}>
            Устройства уже доступны. Продолжай знакомство с каталогом или выбери
            действие ниже.
          </p>
        </div>
        <figure className={styles.art}>
          <img
            src={config.meme.src}
            width="960"
            height="960"
            alt={config.meme.alt}
            fetchPriority="high"
          />
          <figcaption>
            <span>{config.meme.label}</span>
            <b>
              {featureMemeCaption(
                feature,
                settings.learningMode ? settings.developerName : null,
              )}
            </b>
          </figcaption>
        </figure>
      </section>
      <AvailableActions writesEnabled={settings.writesEnabled} />
    </div>
  );
}
