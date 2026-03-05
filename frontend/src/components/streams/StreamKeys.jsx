import { useState } from 'react';
import { Row, Col, Button, Form, Modal, Badge, Spinner } from 'react-bootstrap';
import { FaKey, FaPlus, FaEdit, FaTrash, FaCopy, FaCheck, FaToggleOn, FaToggleOff } from 'react-icons/fa';
import { Card } from '../ui';
import { useStreamKeys } from '../../hooks/useStreamKeys';
import styles from './StreamKeys.module.css';

function StreamKeys() {
  const { streamKeys, loading, addKey, updateKey, deleteKey, toggleKey } = useStreamKeys();
  const [showModal, setShowModal] = useState(false);
  const [editingKey, setEditingKey] = useState(null);
  const [formData, setFormData] = useState({ name: '', key: '', description: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const host = window.location.hostname;

  const handleOpenModal = (streamKey = null) => {
    if (streamKey) {
      setEditingKey(streamKey);
      setFormData({
        name: streamKey.name,
        key: streamKey.key,
        description: streamKey.description || '',
      });
    } else {
      setEditingKey(null);
      setFormData({ name: '', key: '', description: '' });
    }
    setError('');
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingKey(null);
    setFormData({ name: '', key: '', description: '' });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.key.trim()) {
      setError('Name and key are required');
      return;
    }

    setSaving(true);
    setError('');

    try {
      if (editingKey) {
        await updateKey(editingKey.id, formData);
      } else {
        await addKey(formData);
      }
      handleCloseModal();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Delete stream key "${name}"?`)) {
      try {
        await deleteKey(id);
      } catch (err) {
        alert('Failed to delete: ' + err.message);
      }
    }
  };

  const handleToggle = async (id, currentStatus) => {
    try {
      await toggleKey(id, !currentStatus);
    } catch (err) {
      alert('Failed to toggle: ' + err.message);
    }
  };

  const handleCopy = async (text, id) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-9999px';
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Copy failed:', err);
    }
  };

  const getRtmpUrl = (key) => `rtmp://${host}:1935/live/${key}`;

  if (loading) {
    return (
      <Card title="Stream Keys" icon={FaKey}>
        <div className="text-center py-4">
          <Spinner animation="border" variant="primary" size="sm" />
          <span className="ms-2">Loading...</span>
        </div>
      </Card>
    );
  }

  return (
    <>
      <Card 
        title="Stream Keys" 
        icon={FaKey}
        action={
          <Button size="sm" variant="primary" onClick={() => handleOpenModal()}>
            <FaPlus className="me-1" /> Add Key
          </Button>
        }
      >
        {streamKeys.length === 0 ? (
          <div className="text-center py-4 text-secondary">
            No stream keys configured. Add one to get started.
          </div>
        ) : (
          <div className={styles.keysList}>
            {streamKeys.map((streamKey) => (
              <div key={streamKey.id} className={styles.keyItem}>
                <div className={styles.keyHeader}>
                  <div className={styles.keyInfo}>
                    <span className={styles.keyName}>{streamKey.name}</span>
                    <Badge 
                      bg={streamKey.isActive ? 'success' : 'secondary'}
                      className={styles.badge}
                    >
                      {streamKey.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <div className={styles.keyActions}>
                    <Button
                      size="sm"
                      variant="link"
                      className={styles.actionBtn}
                      onClick={() => handleToggle(streamKey.id, streamKey.isActive)}
                      title={streamKey.isActive ? 'Deactivate' : 'Activate'}
                    >
                      {streamKey.isActive ? <FaToggleOn className="text-success" /> : <FaToggleOff />}
                    </Button>
                    <Button
                      size="sm"
                      variant="link"
                      className={styles.actionBtn}
                      onClick={() => handleOpenModal(streamKey)}
                      title="Edit"
                    >
                      <FaEdit />
                    </Button>
                    <Button
                      size="sm"
                      variant="link"
                      className={`${styles.actionBtn} text-danger`}
                      onClick={() => handleDelete(streamKey.id, streamKey.name)}
                      title="Delete"
                    >
                      <FaTrash />
                    </Button>
                  </div>
                </div>
                
                {streamKey.description && (
                  <div className={styles.keyDesc}>{streamKey.description}</div>
                )}
                
                <div className={styles.keyUrl}>
                  <code>{getRtmpUrl(streamKey.key)}</code>
                  <Button
                    size="sm"
                    variant={copiedId === streamKey.id ? 'success' : 'outline-secondary'}
                    onClick={() => handleCopy(getRtmpUrl(streamKey.key), streamKey.id)}
                    className={styles.copyBtn}
                  >
                    {copiedId === streamKey.id ? <FaCheck /> : <FaCopy />}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Add/Edit Modal */}
      <Modal show={showModal} onHide={handleCloseModal} centered className={styles.modal}>
        <Modal.Header closeButton className={styles.modalHeader}>
          <Modal.Title>
            {editingKey ? 'Edit Stream Key' : 'Add Stream Key'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body className={styles.modalBody}>
            {error && (
              <div className="alert alert-danger py-2 small">{error}</div>
            )}
            
            <Form.Group className="mb-3">
              <Form.Label className="small text-secondary text-uppercase">Name *</Form.Label>
              <Form.Control
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Drone Camera 1"
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label className="small text-secondary text-uppercase">Stream Key *</Form.Label>
              <Form.Control
                type="text"
                value={formData.key}
                onChange={(e) => setFormData({ ...formData, key: e.target.value.replace(/[^a-zA-Z0-9_-]/g, '') })}
                placeholder="e.g., drone1"
                required
              />
              <Form.Text className="text-muted">
                Only letters, numbers, hyphens, and underscores
              </Form.Text>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label className="small text-secondary text-uppercase">Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Optional description..."
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer className={styles.modalFooter}>
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={saving}>
              {saving ? (
                <>
                  <Spinner size="sm" animation="border" className="me-1" />
                  Saving...
                </>
              ) : (
                editingKey ? 'Update' : 'Create'
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
}

export default StreamKeys;
