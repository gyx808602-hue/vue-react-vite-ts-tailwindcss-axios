export interface ApiResponse<T = unknown> {
  code: number
  data: T
  message: string
}

export interface PageData<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

export interface PageParams {
  page: number
  pageSize: number
}
