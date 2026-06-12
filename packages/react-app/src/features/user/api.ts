import request, { get, post, put, del } from '@/utils/request'


import type { User } from './types'

export const getUserList = (params?: object) => get<User[]>('/user/list', params)
export const createUser = (data: Partial<User>) => post<User>('/user', data)
export const updateUser = (id: number, data: Partial<User>) => put<User>(`/user/${id}`, data)
export const deleteUser = (id: number) => del<void>(`/user/${id}`)
export const getUserList1 = () => {
  return request({
    url: '/user/list',
    method: 'get',
  })
}