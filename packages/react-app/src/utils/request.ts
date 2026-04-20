import axios from 'axios'

import { storage } from './storage'

import type { ApiResponse } from '@/types/api'
import type { AxiosRequestConfig, AxiosResponse } from 'axios'


const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json;charset=utf-8' },
})

// 请求拦截器：自动注入 Token
request.interceptors.request.use(
  config => {
    const token = storage.getToken()
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  error => Promise.reject(error),
)

// 响应拦截器：统一处理业务错误和 401
request.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    const { code, data, message } = response.data
    if (code !== 0) return Promise.reject(new Error(message || '请求失败'))
    return data as unknown as AxiosResponse<ApiResponse>
  },
  error => {
    if (error.response?.status === 401) {
      storage.removeToken()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  },
)

export const get = <T>(url: string, params?: object, config?: AxiosRequestConfig) =>
  request.get<T, T>(url, { params, ...config })

export const post = <T>(url: string, data?: object, config?: AxiosRequestConfig) =>
  request.post<T, T>(url, data, config)

export const put = <T>(url: string, data?: object, config?: AxiosRequestConfig) =>
  request.put<T, T>(url, data, config)

export const del = <T>(url: string, config?: AxiosRequestConfig) =>
  request.delete<T, T>(url, config)

export default request
