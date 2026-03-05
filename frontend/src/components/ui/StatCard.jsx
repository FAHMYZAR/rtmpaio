import styles from './StatCard.module.css';

function StatCard({ title, value, icon: Icon, variant = 'default' }) {
  return (
    <div className={`${styles.statCard} ${styles[variant]}`}>
      <div className={styles.iconWrapper}>
        {Icon && <Icon />}
      </div>
      <div className={styles.value}>{value}</div>
      <div className={styles.label}>{title}</div>
    </div>
  );
}

export default StatCard;
