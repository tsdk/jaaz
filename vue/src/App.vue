<template>
  <router-view />
  <LoginDialog />
  <SettingsDialog />
  <Toaster position="bottom-center" rich-colors />
</template>

<script setup lang="ts">
import LoginDialog from '@/components/auth/LoginDialog.vue'
import SettingsDialog from '@/components/settings/SettingsDialog.vue'
import { Toaster } from 'vue-sonner'
import { onMounted } from 'vue'
import { ensureSocket } from '@/lib/socketSingleton'
import { useAuthStore } from '@/stores/auth'
import { useModelsSync } from '@/composables/useModelsSync'

useModelsSync()

const auth = useAuthStore()

onMounted(async () => {
  await auth.refreshAuth()

  try {
    await ensureSocket()
  } catch (e) {
    console.warn('Socket connect:', e)
  }

  try {
    const installed = await window.electronAPI?.checkComfyUIInstalled?.()
    if (installed) {
      await window.electronAPI?.startComfyUIProcess?.()
    }
  } catch {
    /* ignore */
  }
})
</script>
