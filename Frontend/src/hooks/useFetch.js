import { useState, useEffect, useCallback } from 'react';

export function useFetch(apiFn) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError('');
    try {
      const res = await apiFn(...args);
      const result = res.data?.data || res.data || [];
      setData(result);
      return result;
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar datos');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiFn]);

  useEffect(() => {
    execute();
  }, [execute]);

  return { data, setData, loading, error, setError, refetch: execute };
}
