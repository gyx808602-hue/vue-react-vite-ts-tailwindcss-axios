<script setup lang="ts">
// 侧边栏布局框架（占位骨架）
// 后续业务开发时在此添加 Sidebar / Header 等布局组件
</script>

<template>
  <div class="flex h-screen overflow-hidden bg-[--color-bg-base]">
    <!-- 侧边栏（后续实现） -->
    <aside class="w-60 shrink-0 border-r border-[--color-border] bg-[--color-bg-card]">
      <div class="flex h-14 items-center justify-center border-b border-[--color-border]">
        <span class="text-lg font-semibold text-[--color-primary]">Vue App</span>
      </div>
    </aside>

    <!-- 主内容区 -->
    <div class="flex flex-1 flex-col overflow-hidden">
      <!-- 顶部导航（后续实现） -->
      <header class="flex h-14 items-center border-b border-[--color-border] bg-[--color-bg-card] px-4">
        <span class="text-sm text-[--color-text-secondary]">顶部导航占位</span>
      </header>

      <!-- 页面内容 -->
      <main class="flex-1 overflow-auto p-4">
        <RouterView />
      </main>
    </div>
  </div>
</template>
