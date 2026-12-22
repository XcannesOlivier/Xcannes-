import styles from "./StatementFeatureGuide.module.css";

export default function StatementFeatureGuide({ className, headingId, heading, features }) {
  return (
    <section className={`${className} ${styles.guide}`} aria-labelledby={headingId}>
      <h3 id={headingId} className={styles.heading}>{heading}</h3>
      <ul className={styles.features}>
        {features.map(({ Icon, title, description }, index) => (
          <li key={index}>
            <span className={styles.featureIcon}><Icon aria-hidden="true" /></span>
            <div>
              <h4 className={styles.title}>{title}</h4>
              <p className={styles.description}>{description}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
