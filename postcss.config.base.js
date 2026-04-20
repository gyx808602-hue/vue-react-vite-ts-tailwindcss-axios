import tailwindcss from '@tailwindcss/postcss'
import oklabFunction from '@csstools/postcss-oklab-function'

/** @type {import('postcss').Config} */
export default {
  plugins: [
    tailwindcss(),             // TailwindCSS v4 官方 PostCSS 插件（函数调用形式）
    oklabFunction({ preserve: true }), // oklch → rgb fallback，兼容旧版 Chrome 内核
  ],
}
