import { defineStore } from 'pinia'
import { ref } from 'vue'

import { getUserList } from './api'

import type { User } from './types'

export const useUserStore = defineStore('user', () => {
  const list = ref<User[]>([])
  const loading = ref(false)
  const total = ref(0)

  /** 获取用户列表 */
  async function fetchList(params?: object) {
    loading.value = true
    try {
      const data = await getUserList(params)
      list.value = data as unknown as User[]
    } finally {
      loading.value = false
    }
  }

  return { list, loading, total, fetchList }
})
