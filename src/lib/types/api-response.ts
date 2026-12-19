// Backend envelope + pagination contracts shared by the API client,
// dashboard data adapters, and query hook.

export type ApiMeta = {
  page?: number;
  limit?: number;
  total?: number;
  nextCursor?: string | null;
};

export type ApiSuccess<T> = {
  success: true;
  data: T;
  meta?: ApiMeta;
};

export type ApiFailure = {
  success: false;
  error: { code: string; message: string; details?: unknown };
};

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
};

export type PagedResult<T> = {
  items: T[];
  meta: PaginationMeta;
};

export type ApiQueryState<T> = {
  data: T | null;
  error: string | null;
  isLoading: boolean;
  refetch: () => void;
};
