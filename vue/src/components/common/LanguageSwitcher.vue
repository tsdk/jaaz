<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger as-child>
      <UiButton
        size="sm"
        variant="ghost"
        type="button"
        class="h-8 w-8 shrink-0 p-0"
        :aria-label="t('common.languageSwitcher')"
      >
        <Languages class="size-5 shrink-0" />
      </UiButton>
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent align="end" side="bottom" :side-offset="8" class="z-[100] min-w-[10rem] rounded-lg border border-border bg-popover p-1 shadow-md">
        <DropdownMenuItem
          v-for="lang in languages"
          :key="lang.code"
          class="cursor-pointer rounded-md px-2 py-2 text-sm outline-none hover:bg-muted"
          :class="currentLanguage === lang.code ? 'bg-accent' : ''"
          @select.prevent="changeLanguage(lang.code)"
        >
          {{ lang.name }}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>

<script setup lang="ts">
import UiButton from '@/components/ui/UiButton.vue'
import { i18n } from '@/i18n'
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from 'radix-vue'
import { Languages } from 'lucide-vue-next'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t, locale } = useI18n()

const languages = computed(() => [
  { code: 'en' as const, name: t('common.languages.en') },
  { code: 'zh-CN' as const, name: t('common.languages.zh-CN') },
])

const currentLanguage = computed(() => locale.value)

function changeLanguage(code: 'en' | 'zh-CN') {
  i18n.global.locale.value = code
  localStorage.setItem('language', code)
}
</script>
