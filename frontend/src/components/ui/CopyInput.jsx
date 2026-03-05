import { useState, useRef } from 'react';
import { InputGroup, Form, Button } from 'react-bootstrap';
import { FaCopy, FaCheck } from 'react-icons/fa';
import styles from './CopyInput.module.css';

function CopyInput({ label, value, hint }) {
  const [copied, setCopied] = useState(false);
  const inputRef = useRef(null);

  const handleCopy = async () => {
    try {
      // Try modern clipboard API first
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        // Fallback for non-secure contexts (HTTP)
        const textArea = document.createElement('textarea');
        textArea.value = value;
        textArea.style.position = 'fixed';
        textArea.style.left = '-9999px';
        textArea.style.top = '-9999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Copy failed:', err);
      // Last resort: select the input for manual copy
      if (inputRef.current) {
        inputRef.current.select();
        alert('Press Ctrl+C to copy');
      }
    }
  };

  return (
    <div className={styles.wrapper}>
      {label && <Form.Label className={styles.label}>{label}</Form.Label>}
      <InputGroup>
        <Form.Control
          ref={inputRef}
          type="text"
          value={value}
          readOnly
          className={styles.input}
          onClick={(e) => e.target.select()}
        />
        <Button
          variant={copied ? 'outline-success' : 'outline-secondary'}
          onClick={handleCopy}
          className={styles.button}
          title="Copy to clipboard"
        >
          {copied ? <FaCheck /> : <FaCopy />}
        </Button>
      </InputGroup>
      {hint && <Form.Text className={styles.hint}>{hint}</Form.Text>}
    </div>
  );
}

export default CopyInput;
