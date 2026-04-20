/** 用户实体类型 */
export interface User {
  id: number
  name: string
  email: string
  role: string
  status: 'active' | 'inactive'
  createdAt: string
}

/** 用户表单类型 */
export type UserForm = Omit<User, 'id' | 'createdAt'>
