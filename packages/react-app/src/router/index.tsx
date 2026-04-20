import { createBrowserRouter } from 'react-router-dom'

import BlankLayout from '@/layouts/BlankLayout'
import SidebarLayout from '@/layouts/SidebarLayout'

// 用 ReturnType 推导 createBrowserRouter 的返回值类型
// 比 import Router 更稳定，避免跨包类型引用问题
export const router: ReturnType<typeof createBrowserRouter> = createBrowserRouter([
  {
    path: '/',
    element: <SidebarLayout />,
    children: [
      {
        index: true,
        lazy: () => import('@/pages/HomePage').then(m => ({ Component: m.default })),
      },
    ],
  },
  {
    path: '/login',
    element: <BlankLayout />,
    children: [
      {
        index: true,
        lazy: () => import('@/pages/LoginPage').then(m => ({ Component: m.default })),
      },
    ],
  },
  {
    path: '*',
    lazy: () => import('@/pages/NotFoundPage').then(m => ({ Component: m.default })),
  },
])

export default router
