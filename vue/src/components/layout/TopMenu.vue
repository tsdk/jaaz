<template>
  <div
    class="sticky top-0 z-10 flex h-8 w-full select-none items-center justify-between border-b border-border bg-background px-4"
  >
    <div class="flex shrink-0 items-center gap-8">
      <div class="group flex cursor-pointer items-center gap-2" @click="goHome">
        <ChevronLeft
          v-if="route.path !== '/'"
          class="size-5 transition-transform duration-300 group-hover:-translate-x-0.5"
        />
        <img :src="LOGO_URL" alt="logo" class="size-5" draggable="false" />
        <span class="flex h-7 items-center text-xl font-bold">
          {{ route.path === '/' ? 'Jaaz' : t('canvas.back') }}
        </span>
      </div>
      <UiButton
        :variant="route.path === '/assets' ? 'default' : 'ghost'"
        size="sm"
        class="flex items-center rounded-none font-bold"
        @click="router.push('/assets')"
      >
        <ImageIcon class="size-4" />
        {{ t('canvas.assets', 'Library') }}
      </UiButton>
    </div>

    <div class="flex min-w-0 flex-1 justify-center px-2">
      <slot name="middle" />
    </div>

    <div class="flex shrink-0 items-center gap-2">
      <slot name="right" />
      <UiButton
        size="sm"
        variant="ghost"
        type="button"
        class="h-8 w-8 shrink-0 p-0"
        @click="configs.setShowSettingsDialog(true)"
      >
        <SettingsIcon class="size-5 shrink-0" />
      </UiButton>
      <LanguageSwitcher />
      <ThemeButton />
      <UserMenu />
    </div>
  </div>
</template>

<script setup lang="ts">
import LanguageSwitcher from '@/components/common/LanguageSwitcher.vue'
import ThemeButton from '@/components/theme/ThemeButton.vue'
import UserMenu from '@/components/auth/UserMenu.vue'
import { LOGO_URL } from '@/constants'
import { useConfigsStore } from '@/stores/configs'
import { ChevronLeft, Image as ImageIcon, Settings } from 'lucide-vue-next'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import UiButton from '@/components/ui/UiButton.vue'

const SettingsIcon = Settings

const configs = useConfigsStore()

const { t } = useI18n()
const route = useRoute()
const router = useRouter()

function goHome() {
  router.push('/')
}
</script>
