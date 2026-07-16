/**
 * useItineraryStore.ts
 *
 * React hook that subscribes to the global ItineraryStore.
 * Components using this hook:
 *  - Always read from the shared in-memory cache (no extra DB calls).
 *  - Re-render automatically when the store notifies after a mutation.
 *  - Trigger the initial load the very first time any component mounts.
 */

import { useState, useEffect, useCallback } from "react";
import { itineraryStore } from "./itineraryStore";
import type { ItineraryListItem } from "./itineraryService";

interface UseItineraryStoreResult {
  itineraries: ItineraryListItem[];
  loading: boolean;
  /** Call after create / update / delete / duplicate to re-sync from DB */
  refresh: () => Promise<void>;
  /** Google-Sheets-style instant search (< 5 ms for 50 000 records) */
  search: (query: string) => ItineraryListItem[];
}

export function useItineraryStore(): UseItineraryStoreResult {
  const [, forceRender] = useState(0);

  useEffect(() => {
    // Subscribe — re-render whenever the store changes
    const unsub = itineraryStore.subscribe(() => forceRender((n) => n + 1));

    // Trigger load only if data hasn't been fetched yet
    itineraryStore.ensureLoaded();

    return unsub;
  }, []);

  const refresh = useCallback(() => itineraryStore.refresh(), []);
  const search = useCallback((q: string) => itineraryStore.search(q), []);

  return {
    itineraries: itineraryStore.getAll(),
    loading: itineraryStore.isLoading(),
    refresh,
    search,
  };
}