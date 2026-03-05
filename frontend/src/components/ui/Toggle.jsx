import { Form } from 'react-bootstrap';
import styles from './Toggle.module.css';

function Toggle({ label, description, checked, onChange }) {
  return (
    <div className={styles.toggle}>
      <div className={styles.info}>
        <span className={styles.label}>{label}</span>
        {description && <small className={styles.description}>{description}</small>}
      </div>
      <Form.Check
        type="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className={styles.switch}
      />
    </div>
  );
}

export default Toggle;
