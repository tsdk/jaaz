import type { AuthStatus } from '@/api/auth'
import { getAuthStatus } from '@/api/auth'
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const authStatus = ref<AuthStatus>({
    status: 'logged_out',
    is_logged_in: false,
  })
  const isLoading = ref(true)

  async function refreshAuth() {
    try {
      isLoading.value = true
      authStatus.value = await getAuthStatus()
    } finally {
      isLoading.value = false
    }
  }

  return { authStatus, isLoading, refreshAuth }
})
