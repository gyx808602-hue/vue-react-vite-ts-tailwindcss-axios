import baseConfig from '../../eslint.config.base.js'
import pluginReact from 'eslint-plugin-react'
import pluginReactHooks from 'eslint-plugin-react-hooks'

/** @type {import('eslint').Linter.Config[]} */
export default [
  ...baseConfig,
  pluginReact.configs.flat.recommended,
  {
    plugins: { 'react-hooks': pluginReactHooks },
    settings: { react: { version: 'detect' } },
    rules: {
      ...pluginReactHooks.configs.recommended.rules,
      'react/react-in-jsx-scope': 'off',  // Vite 不需要手动 import React
      'react/prop-types': 'off',          // TypeScript 已覆盖
      'react/display-name': 'off',
    },
  },
]
