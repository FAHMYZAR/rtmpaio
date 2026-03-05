import { useEffect, useState, useCallback } from 'react';
import srsApi from '../services/srsApi';
import { useApp } from '../context/AppContext';

/**
 * Hook for fetching and managing SRS server data
 */
export function useSrsData(refreshInterval = 5000) {
  const { state, actions } = useApp();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const [summaryRes, streamsRes, versionRes] = await Promise.all([
        srsApi.getSummary(),
        srsApi.getStreams(),
        srsApi.getVersion(),
      ]);

      if (summaryRes.code === 0) {
        const data = summaryRes.data;
        actions.setServerStatus('online');
        actions.setStats({
          clients: data.self?.clients || 0,
          bandwidth: Math.round((data.self?.kbps || 0) / 1000 * 10) / 10,
        });
        actions.setServerInfo({
          uptime: data.self?.srs_uptime || 0,
        });
      }

      if (streamsRes.code === 0) {
        actions.setStreams(streamsRes.streams || []);
      }

      if (versionRes.code === 0) {
        actions.setServerInfo({
          version: versionRes.data?.version,
          pid: versionRes.data?.pid,
        });
      }

      setError(null);
    } catch (err) {
      actions.setServerStatus('offline');
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [actions]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, refreshInterval);
    return () => clearInterval(interval);
  }, [fetchData, refreshInterval]);

  return {
    loading,
    error,
    refresh: fetchData,
    server: state.server,
    streams: state.streams,
    clients: state.clients,
    bandwidth: state.bandwidth,
  };
}

export default useSrsData;
