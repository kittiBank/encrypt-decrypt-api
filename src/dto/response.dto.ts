export interface ApiResponse<T = null> {
  successful: boolean;
  error_code: string;
  data: T | null;
}
