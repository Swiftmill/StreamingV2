import { useEffect, useState, useCallback } from 'react';

const STORAGE_KEY = 'streamingv2-progress';

function readLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    return data.entries || [];
  } catch (error) {
    console.warn('Failed to read local progress', error);
    return [];
  }
}

function writeLocal(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ entries }));
}

export default function useProgress(options = {}) {
  const autoload = options.autoload !== false;
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!autoload) {
      setLoading(false);
      setEntries(readLocal());
      return undefined;
    }
    let cancelled = false;
    async function load() {
      try {
        const response = await fetch('/api/user/progress', {
          credentials: 'include'
        });
        if (response.ok) {
          const data = await response.json();
          if (!cancelled) {
            setEntries(data.entries || []);
          }
        } else if (response.status === 401) {
          const localEntries = readLocal();
          if (!cancelled) {
            setEntries(localEntries);
          }
        }
      } catch (error) {
        console.error(error);
        if (!cancelled) {
          setEntries(readLocal());
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [autoload]);

  const updateEntry = useCallback(async (entry) => {
    setEntries((current) => {
      const next = [...current];
      const index = next.findIndex((item) => item.id === entry.id);
      if (index >= 0) {
        next[index] = { ...next[index], ...entry, updatedAt: new Date().toISOString() };
      } else {
        next.unshift({ ...entry, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
      }
      return next.slice(0, 12);
    });

    try {
      const response = await fetch('/api/user/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(entry)
      });
      if (!response.ok) {
        throw new Error('Not authenticated');
      }
    } catch (error) {
      const localEntries = readLocal();
      const next = [...localEntries];
      const index = next.findIndex((item) => item.id === entry.id);
      if (index >= 0) {
        next[index] = { ...next[index], ...entry, updatedAt: new Date().toISOString() };
      } else {
        next.unshift({ ...entry, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
      }
      writeLocal(next.slice(0, 20));
    }
  }, []);

  return { entries, loading, updateEntry };
}
