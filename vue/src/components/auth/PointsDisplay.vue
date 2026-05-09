<template>
  <div class="flex items-center relative">
    <div
      class="flex items-center bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full border border-gray-200 dark:border-gray-700 pr-8"
    >
      <Zap class="w-3.5 h-3.5 text-black dark:text-white mr-1.5" />
      <span class="text-xs font-semibold text-black dark:text-white">{{ points }}</span>
    </div>
    <div class="absolute -right-0.5">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useBalance } from '@/composables/useBalance'
import { Zap } from 'lucide-vue-next'
import { computed } from 'vue'

const { balance } = useBalance()
const points = computed(() => Math.max(0, Math.floor(parseFloat(balance.value) * 100)))
</script>
