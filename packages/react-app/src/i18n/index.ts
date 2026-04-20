import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import enUS from './locales/en-US'
import zhCN from './locales/zh-CN'

/**
 * i18next 初始化
 * 在 main.tsx 顶部 import './i18n' 即可触发，无需 Provider 包裹
 */
i18n.use(initReactI18next).init({
  lng: 'zh-CN',
  fallbackLng: 'en-US',
  resources: {
    'zh-CN': { translation: zhCN },
    'en-US': { translation: enUS },
  },
  interpolation: {
    escapeValue: false, // React 已做 XSS 转义
  },
})

export default i18n
