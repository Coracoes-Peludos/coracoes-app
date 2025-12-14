export interface PaginationConfig {
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export function getDefaultPaginationConfig(): PaginationConfig {
  return {
    pageNumber: 1,
    pageSize: 5,
    totalCount: 0,
    totalPages: 0,
    hasPrevious: false,
    hasNext: false,
  };
}
