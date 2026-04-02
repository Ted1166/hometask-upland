import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchChain, fetchStats } from '../api/blockchain.api';

const POLL_INTERVAL_MS = 5000;

const useBlockchain = (pollInterval = POLL_INTERVAL_MS) => {
  const [chain,   setChain]   = useState(null);
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const intervalRef = useRef(null);

  const refresh = useCallback(async () => {
    try {
      const [chainData, statsData] = await Promise.all([fetchChain(), fetchStats()]);
      setChain(chainData);
      setStats(statsData);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to connect to the blockchain API.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    intervalRef.current = setInterval(refresh, pollInterval);
    return () => clearInterval(intervalRef.current);
  }, [refresh, pollInterval]);

  return { chain, stats, loading, error, refresh };
};

export default useBlockchain;