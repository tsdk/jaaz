<template>
  <DialogRoot v-model:open="open">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-50 bg-black/50" />
      <DialogContent
        class="fixed left-1/2 top-1/2 z-50 w-[min(100%-2rem,26rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border-0 bg-white p-7 sm:p-8 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] focus:outline-none"
      >
        <div class="relative">
          <DialogClose as-child>
            <button
              type="button"
              class="absolute -right-1 -top-1 flex size-8 items-center justify-center rounded-md text-[#666666] transition-colors hover:bg-black/5 focus-visible:outline focus-visible:ring-2 focus-visible:ring-black/20"
              :aria-label="t('common.auth.cancel')"
            >
              <X class="size-4 stroke-[1.5]" />
            </button>
          </DialogClose>

          <DialogTitle
            class="pr-8 text-xl font-bold leading-tight tracking-tight text-black"
          >
            {{ t('common.auth.loginToJaaz') }}
          </DialogTitle>

          <DialogDescription class="mt-2 text-sm leading-relaxed text-[#666666]">
            {{ t('common.auth.loginDescription') }}
          </DialogDescription>

          <p
            v-if="authMessage"
            class="mt-4 min-h-[1.25rem] text-sm text-[#666666]"
          >
            {{ authMessage }}
          </p>

          <button
            type="button"
            class="mt-6 flex h-12 w-full items-center justify-center rounded-xl bg-[#1A1A1A] text-sm font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline focus-visible:ring-2 focus-visible:ring-[#1A1A1A] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
            :disabled="isBusy"
            @click="handleLogin"
          >
            {{ isBusy ? t('common.auth.preparingLogin') : t('common.auth.startLogin') }}
          </button>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script setup lang="ts">
import {
  pollDeviceAuth,
  saveAuthData,
  startDeviceAuth,
} from '@/api/auth'
import { updateJaazApiKey } from '@/api/config'
import { useAuthStore } from '@/stores/auth'
import { useConfigsStore } from '@/stores/configs'
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'radix-vue'
import { useQueryClient } from '@tanstack/vue-query'
import { X } from 'lucide-vue-next'
import { storeToRefs } from 'pinia'
import { computed, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const auth = useAuthStore()
const configs = useConfigsStore()
const { showLoginDialog } = storeToRefs(configs)
const queryClient = useQueryClient()

const open = computed({
  get: () => showLoginDialog.value,
  set: (v: boolean) => configs.setShowLoginDialog(v),
})

const authMessage = ref('')
const isBusy = ref(false)
let pollTimer: ReturnType<typeof setInterval> | null = null

function clearPoll() {
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

watch(showLoginDialog, (v) => {
  if (!v) {
    authMessage.value = ''
    isBusy.value = false
    clearPoll()
  }
})

onUnmounted(() => clearPoll())

async function handleLogin() {
  try {
    isBusy.value = true
    authMessage.value = t('common.auth.preparingLoginMessage')
    const result = await startDeviceAuth()
    authMessage.value = result.message
    startPolling(result.code)
  } catch (e) {
    console.error(e)
    authMessage.value = t('common.auth.loginRequestFailed')
    isBusy.value = false
  }
}

function startPolling(code: string) {
  clearPoll()
  const poll = async () => {
    try {
      const result = await pollDeviceAuth(code)
      if (result.status === 'authorized' && result.token && result.user_info) {
        saveAuthData(result.token, result.user_info)
        await updateJaazApiKey(result.token)
        authMessage.value = t('common.auth.loginSuccessMessage')
        clearPoll()
        await auth.refreshAuth()
        await queryClient.invalidateQueries({ queryKey: ['list_models_2'] })
        await queryClient.invalidateQueries({ queryKey: ['balance'] })
        setTimeout(() => {
          open.value = false
          isBusy.value = false
        }, 1500)
      } else if (result.status === 'expired') {
        authMessage.value = t('common.auth.authExpiredMessage')
        clearPoll()
        isBusy.value = false
      } else if (result.status === 'error') {
        authMessage.value = result.message || t('common.auth.authErrorMessage')
        clearPoll()
        isBusy.value = false
      } else {
        authMessage.value = t('common.auth.waitingForBrowser')
      }
    } catch (e) {
      console.error(e)
      authMessage.value = t('common.auth.pollErrorMessage')
      clearPoll()
      isBusy.value = false
    }
  }
  poll()
  pollTimer = setInterval(poll, 1000)
}

</script>
