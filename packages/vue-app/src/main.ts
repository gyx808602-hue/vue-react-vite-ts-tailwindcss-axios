import ElementPlus from 'element-plus'
import { createApp } from 'vue'
import 'element-plus/dist/index.css'

import App from './App.vue'
import { i18n } from './i18n'
import { router } from './router'
import { pinia } from './store'
import './styles/main.css'

const app = createApp(App)

app
  .use(ElementPlus)
  .use(i18n)     // 多语言
  .use(pinia)    // 状态管理
  .use(router)   // 路由
  .mount('#app')
