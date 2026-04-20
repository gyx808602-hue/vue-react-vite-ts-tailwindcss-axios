import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import importPlugin from 'eslint-plugin-import'
import prettierConfig from 'eslint-config-prettier'

/** @type {import('eslint').Linter.Config[]} */
export default [
  js.configs.recommended,
  ...tseslint.configs.recommended,
  importPlugin.flatConfigs.recommended,
  prettierConfig, // 必须放最后，覆盖与 Prettier 冲突的格式规则

  {
    settings: {
      // 告诉 eslint-plugin-import 使用 TypeScript 解析器
      // 让它能理解路径别名（@/）和无扩展名导入
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true, // 优先尝试 @types/* 类型包
        },
      },
    },

    rules: {
      // TypeScript 规范
      '@typescript-eslint/no-explicit-any': 'error',       // 禁止 any
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports' }, // import type 分离类型导入
      ],

      // Import 排序：三方库 → 内部模块（@/）→ 相对路径
      'import/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index', 'object', 'type'],
          pathGroups: [
            {
              pattern: '@/**',
              group: 'internal',
              position: 'after',
            },
          ],
          pathGroupsExcludedImportTypes: ['type'],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
      'import/no-duplicates': 'error',

      // 通用规范
      'no-console': ['warn', { allow: ['warn', 'error'] }], // 允许 warn/error，禁止 log
      'no-debugger': 'error',
      'prefer-const': 'error',
      'no-var': 'error',
    },
  },

  {
    // 忽略构建产物和配置文件
    ignores: ['dist/**', 'node_modules/**', '*.config.*', 'openspec/**'],
  },
]
