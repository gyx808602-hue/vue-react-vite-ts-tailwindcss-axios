export interface User {
  id: number
  name: string
  email: string
  role: string
  status: 'active' | 'inactive'
  createdAt: string
}

export type UserForm = Omit<User, 'id' | 'createdAt'>
