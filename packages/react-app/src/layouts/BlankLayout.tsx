import { Outlet } from 'react-router-dom'

/** 空白布局（登录页/全屏页使用） */
export default function BlankLayout() {
  return (
    <div className="min-h-screen bg-[--color-bg-base]">
      <Outlet />
    </div>
  )
}
