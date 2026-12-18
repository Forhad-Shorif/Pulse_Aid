"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { ApiError } from "@/lib/api/client";

export type ApiQueryState<T> = {
  data: T | null;
  error: string | null;
  isLoading: boolean;
  refetch: () => void;
};

type QuerySnapshot<T> = {
  requestKey: string;
  data: T | null;
  error: string | null;
};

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
  const [snapshot, setSnapshot] = useState<QuerySnapshot<T>>({
    requestKey: "",
    data: null,
    error: null,
  });

  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  const requestKey = key ? `${key}::${reloadToken}` : null;

  useEffect(() => {
    if (!requestKey) return;

    const controller = new AbortController();
    let active = true;

    fetcherRef
      .current(controller.signal)
      .then((result) => {
        if (!active || controller.signal.aborted) return;
        setSnapshot({ requestKey, data: result, error: null });
      })
      .catch((caught: unknown) => {
        if (!active || controller.signal.aborted) return;
        if (caught instanceof DOMException && caught.name === "AbortError") return;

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
  }, [requestKey]);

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
