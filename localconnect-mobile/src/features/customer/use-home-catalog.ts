import { useEffect, useState } from 'react';
import {
  fetchServiceCategories,
  getCatalogErrorMessage,
  getDemoCategories,
  type ServiceCategory,
} from './home-catalog';

export function useHomeCatalog() {
  const [categories, setCategories] = useState<ServiceCategory[]>(getDemoCategories);
  const [loading, setLoading] = useState(true);
  const [usingDemoCatalog, setUsingDemoCatalog] = useState(false);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    fetchServiceCategories()
      .then((result) => {
        if (!active) return;
        setCategories(result);
        setUsingDemoCatalog(false);
      })
      .catch((failure: unknown) => {
        if (!active) return;
        setCategories(getDemoCategories());
        setUsingDemoCatalog(true);
        setError(getCatalogErrorMessage(failure));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  return {
    categories,
    loading,
    usingDemoCatalog,
    error,
    retry: () => setReloadKey((key) => key + 1),
  };
}
