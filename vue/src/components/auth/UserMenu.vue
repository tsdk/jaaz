<template>
  <DropdownMenuRoot v-if="authStatus.is_logged_in && authStatus.user_info">
    <DropdownMenuTrigger as-child>
      <button
        type="button"
        class="inline-flex items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <PointsDisplay>
          <AvatarRoot class="relative flex h-6 w-6 shrink-0 overflow-hidden rounded-full border border-border bg-muted">
            <AvatarImage
              v-if="authStatus.user_info.image_url"
              class="aspect-square h-full w-full"
              :src="authStatus.user_info.image_url"
              :alt="authStatus.user_info.username"
            />
            <AvatarFallback class="flex h-full w-full items-center justify-center bg-muted text-[10px] font-medium">
              {{ initials }}
            </AvatarFallback>
          </AvatarRoot>
        </PointsDisplay>
      </button>
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent
        class="z-50 min-w-[12rem] overflow-hidden rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md"
        align="end"
        :side-offset="5"
      >
        <DropdownMenuLabel class="px-2 py-1.5 text-sm font-semibold">
          {{ t('common.auth.myAccount') }}
        </DropdownMenuLabel>
        <DropdownMenuItem
          class="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none opacity-70"
          disabled
        >
          {{ authStatus.user_info.username }}
        </DropdownMenuItem>
        <DropdownMenuSeparator class="-mx-1 my-1 h-px bg-border" />
        <DropdownMenuItem
          class="relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent"
          @select="
            (e: Event) => {
              e.preventDefault()
              openBilling()
            }
          "
        >
          {{ t('common.auth.recharge') }}
        </DropdownMenuItem>
        <DropdownMenuSeparator class="-mx-1 my-1 h-px bg-border" />
        <DropdownMenuItem
          class="relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent"
          @select="
            (e: Event) => {
              e.preventDefault()
              handleLogout()
            }
          "
        >
          {{ t('common.auth.logout') }}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>

  <UiButton v-else variant="outline" size="sm" @click="configs.setShowLoginDialog(true)">
    {{ t('common.auth.login') }}
  </UiButton>
</template>

<script setup lang="ts">
import PointsDisplay from '@/components/auth/PointsDisplay.vue'
import UiButton from '@/components/ui/UiButton.vue'
import { BASE_API_URL } from '@/constants'
import { logout } from '@/api/auth'
import { useAuthStore } from '@/stores/auth'
import { useConfigsStore } from '@/stores/configs'
import {
  AvatarFallback,
  AvatarImage,
  AvatarRoot,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'radix-vue'
import { useQueryClient } from '@tanstack/vue-query'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const auth = useAuthStore()
const configs = useConfigsStore()
const { authStatus } = storeToRefs(auth)
const queryClient = useQueryClient()

const initials = computed(() => {
  const u = authStatus.value.user_info?.username
  return u ? u.substring(0, 2).toUpperCase() : 'U'
})

function openBilling() {
  const billingUrl = `${BASE_API_URL}/billing`
  if (window.electronAPI?.openBrowserUrl) {
    void window.electronAPI.openBrowserUrl(billingUrl)
  } else {
    window.open(billingUrl, '_blank')
  }
}

async function handleLogout() {
  await logout()
  await auth.refreshAuth()
  await queryClient.invalidateQueries({ queryKey: ['list_models_2'] })
  await queryClient.invalidateQueries({ queryKey: ['balance'] })
}
</script>
