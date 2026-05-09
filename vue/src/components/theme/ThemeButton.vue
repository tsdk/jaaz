<template>
  <UiButton
    size="sm"
    variant="ghost"
    type="button"
    class="h-8 w-8 shrink-0 p-0"
    :aria-label="isDark ? t('common.theme.switchToLight') : t('common.theme.switchToDark')"
    @click="toggle"
  >
    <Sun v-if="isDark" class="size-5 shrink-0" />
    <Moon v-else class="size-5 shrink-0" />
  </UiButton>
</template>

<script setup lang="ts">
import UiButton from '@/components/ui/UiButton.vue'
import { Moon, Sun } from 'lucide-vue-next'
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const STORAGE_KEY = 'vite-ui-theme'

const isDark = ref(false)

function syncFromDom() {
  isDark.value = document.documentElement.classList.contains('dark')
}

function toggle() {
  const root = document.documentElement
  const next = root.classList.contains('dark') ? 'light' : 'dark'
  localStorage.setItem(STORAGE_KEY, next)
  root.classList.remove('light', 'dark')
  root.classList.add(next)
  isDark.value = next === 'dark'
}

onMounted(syncFromDom)
</script>
