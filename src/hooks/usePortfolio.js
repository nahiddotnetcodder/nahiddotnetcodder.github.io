import { useState, useEffect, useCallback } from 'react';
import { fetchPublicPortfolio } from '../services/githubService';

export function usePortfolio() {
  const [data, setData] = useState(null);
  const [sha, setSha] = useState(null);
  const [source, setSource] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchPublicPortfolio();
      setData(result.data);
      setSha(result.sha);
      setSource(result.source);
      if (result.data?.personalInfo?.name) {
        const { name, designation } = result.data.personalInfo;
        document.title = designation ? `${name} — ${designation}` : name;
      }
      return result;
    } catch (err) {
      setError(err.message || 'Failed to load portfolio data.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, setData, sha, setSha, source, loading, error, reload };
}
