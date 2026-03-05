import { useState, useEffect, useCallback } from 'react';
import streamKeysApi from '../services/streamKeysApi';

export function useStreamKeys() {
  const [streamKeys, setStreamKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchKeys = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const keys = await streamKeysApi.getAll();
      setStreamKeys(keys);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchKeys();
  }, [fetchKeys]);

  const addKey = useCallback(async (data) => {
    try {
      const newKey = await streamKeysApi.create(data);
      setStreamKeys(prev => [newKey, ...prev]);
      return newKey;
    } catch (err) {
      throw err;
    }
  }, []);

  const updateKey = useCallback(async (id, data) => {
    try {
      const updated = await streamKeysApi.update(id, data);
      setStreamKeys(prev => prev.map(k => k.id === id ? updated : k));
      return updated;
    } catch (err) {
      throw err;
    }
  }, []);

  const deleteKey = useCallback(async (id) => {
    try {
      await streamKeysApi.delete(id);
      setStreamKeys(prev => prev.filter(k => k.id !== id));
    } catch (err) {
      throw err;
    }
  }, []);

  const toggleKey = useCallback(async (id, isActive) => {
    try {
      const updated = await streamKeysApi.toggle(id, isActive);
      setStreamKeys(prev => prev.map(k => k.id === id ? updated : k));
      return updated;
    } catch (err) {
      throw err;
    }
  }, []);

  return {
    streamKeys,
    loading,
    error,
    refresh: fetchKeys,
    addKey,
    updateKey,
    deleteKey,
    toggleKey,
  };
}

export default useStreamKeys;
