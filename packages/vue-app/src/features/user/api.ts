import { get, post, put, del } from '@/utils/request'

import type { User } from './types'

/** 获取用户列表 */
export const getUserList = (params?: object) => get<User[]>('/user/list', params)

/** 创建用户 */
export const createUser = (data: Partial<User>) => post<User>('/user', data)

/** 更新用户 */
export const updateUser = (id: number, data: Partial<User>) => put<User>(`/user/${id}`, data)

/** 删除用户 */
export const deleteUser = (id: number) => del<void>(`/user/${id}`)
