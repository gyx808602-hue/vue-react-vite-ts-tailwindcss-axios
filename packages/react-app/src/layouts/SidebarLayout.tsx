import { Outlet } from 'react-router-dom'

/** 侧边栏布局（占位骨架） */
export default function SidebarLayout() {
  return (
    <div className="flex h-screen overflow-hidden bg-[--color-bg-base]">
      {/* 侧边栏 */}
      <aside className="w-60 shrink-0 border-r border-[--color-border] bg-[--color-bg-card]">
        <div className="flex h-14 items-center justify-center border-b border-[--color-border]">
          <span className="text-lg font-semibold text-[--color-primary]">React App</span>
        </div>
      </aside>

      {/* 主内容区 */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-14 items-center border-b border-[--color-border] bg-[--color-bg-card] px-4">
          <span className="text-sm text-[--color-text-secondary]">顶部导航占位</span>
        </header>
        <main className="flex-1 overflow-auto p-4">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
