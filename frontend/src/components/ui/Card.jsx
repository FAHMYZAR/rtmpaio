import { Card as BSCard } from 'react-bootstrap';
import styles from './Card.module.css';

function Card({ title, icon: Icon, action, children, className = '' }) {
  return (
    <BSCard className={`${styles.card} ${className}`}>
      {title && (
        <BSCard.Header className={styles.header}>
          <div className={styles.title}>
            {Icon && <Icon className={styles.icon} />}
            <span>{title}</span>
          </div>
          {action && <div className={styles.action}>{action}</div>}
        </BSCard.Header>
      )}
      <BSCard.Body>{children}</BSCard.Body>
    </BSCard>
  );
}

export default Card;
