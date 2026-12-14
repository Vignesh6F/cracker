import { useEffect, useState } from 'react';
import categoryService from '../services/categoryService';

let cache = null;

export default function useCategories() {
  const [categories, setCategories] = useState(cache || []);
  const [loading, setLoading] = useState(!cache);

  useEffect(() => {
    if (cache) return undefined;
    let cancelled = false;
    categoryService
      .list()
      .then((data) => {
        cache = data.categories || [];
        if (!cancelled) setCategories(cache);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { categories, loading };
}
