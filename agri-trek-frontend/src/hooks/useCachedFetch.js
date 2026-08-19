import { useState, useEffect } from 'react';
import api from '../services/api';

// Global cache object to persist data between page navigations
const globalCache = {};

export function useCachedFetch(url) {
  // If data exists in cache, start with it and set loading to false
  const [data, setData] = useState(globalCache[url] || null);
  const [loading, setLoading] = useState(!globalCache[url]);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        const response = await api.get(url);
        if (!isMounted) return;
        
        // Handle both paginated and direct responses
        const responseData = response.data.data !== undefined && Array.isArray(response.data.data) 
          ? response.data.data 
          : response.data;
          
        globalCache[url] = responseData;
        setData(responseData);
      } catch (err) {
        if (isMounted) setError(err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [url]);

  return { data, loading, error, setData };
}
