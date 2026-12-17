import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';

// Tiny data hook: const { data, error, reload } = useFetch('/aarti/slots')
export function useFetch(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const reload = useCallback(() => api(path).then(setData).catch((e) => setError(e.message)), [path]);
  useEffect(() => { reload(); }, [reload]);
  return { data, error, reload };
}
