"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { ApiError } from "@/lib/api/client";
import type { ApiQueryState } from "@/lib/types/api-response";

type QuerySnapshot<T> = {
  requestKey: string;
  data: T | null;
  error: string | null;
};

type QueryCacheEntry = {
  data: unknown;
  savedAt: number;
};

// Short-lived in-memory cache so revisiting a dashboard page renders its last
// response instantly while a fresh request revalidates in the background.
const QUERY_CACHE_TTL_MS = 30_000;
const queryCache = new Map<string, QueryCacheEntry>();

// Clears cached responses on sign-out so the next account in this tab never
// sees the previous user's dashboard data.
export function clearApiQueryCache() {
  queryCache.clear();
}

// Returns a fresh cached value for a query key, dropping expired entries.
function readCachedQuery<T>(key: string): T | null {
  const entry = queryCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.savedAt > QUERY_CACHE_TTL_MS) {
    queryCache.delete(key);
    return null;
  }
  return entry.data as T;
}

// What: minimal abortable GET/query hook used by dashboard feature widgets.
// Why: TanStack Query is not part of the current dependency set yet, so each
// dashboard page needs one consistent loading/error/retry state without
// duplicating fetch effects (and without storing server data in global state).
// How: reruns whenever the caller's cache key changes, aborts stale requests,
// keeps old data visible during refresh, and maps ApiError to safe messages.
// Loading/error are derived from whether the latest request key has settled,
// so the effect only calls setState inside async callbacks.
export function useApiQuery<T>(
  key: string | null,
  fetcher: (signal: AbortSignal) => Promise<T>,
): ApiQueryState<T> {
  const [reloadToken, setReloadToken] = useState(0);
  const requestKey = key ? `${key}::${reloadToken}` : null;
  const [snapshot, setSnapshot] = useState<QuerySnapshot<T>>(() => {
    const cached = key ? readCachedQuery<T>(key) : null;
    return {
      // Seeding the settled key makes cached data render immediately while
      // the effect below still revalidates it with the server.
      requestKey: cached !== null && requestKey ? requestKey : "",
      data: cached,
      error: null,
    };
  });

  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    if (!requestKey || !key) return;

    const controller = new AbortController();
    let active = true;

    fetcherRef
      .current(controller.signal)
      .then((result) => {
        if (!active || controller.signal.aborted) return;
        queryCache.set(key, { data: result, savedAt: Date.now() });
        setSnapshot({ requestKey, data: result, error: null });
      })
      .catch((caught: unknown) => {
        if (!active || controller.signal.aborted) return;
        if (caught instanceof DOMException && caught.name === "AbortError") return;
        if (caught instanceof ApiError && caught.status === 401) {
          queryCache.clear();
        }

        const message =
          caught instanceof ApiError
            ? caught.message
            : "Could not load this data. Please try again.";
        setSnapshot((previous) => ({
          requestKey,
          data: previous.data,
          error: message,
        }));
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [requestKey, key]);

  const refetch = useCallback(() => {
    setReloadToken((token) => token + 1);
  }, []);

  if (!key) {
    return { data: null, error: null, isLoading: false, refetch };
  }

  const settled = snapshot.requestKey === requestKey;

  return {
    data: settled || snapshot.data ? snapshot.data : null,
    error: settled ? snapshot.error : null,
    isLoading: !settled,
    refetch,
  };
}
