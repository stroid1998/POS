import { useEffect, useState } from 'react';
import { syncEngine, SyncStatus } from '../services/syncEngine';

export function useSync() {
  const [status, setStatus] = useState<SyncStatus>({
    isSyncing: false,
    pendingCount: 0,
    lastSyncedAt: null,
    lastError: null,
  });

  useEffect(() => {
    // Subscribe to sync status updates
    const unsubscribe = syncEngine.subscribe((newStatus) => {
      setStatus(newStatus);
    });

    // Hydrate catalog on mount
    syncEngine.hydrateCatalog();

    return () => {
      unsubscribe();
    };
  }, []);

  const triggerSync = async () => {
    await syncEngine.syncAll();
  };

  return {
    ...status,
    triggerSync,
  };
}
