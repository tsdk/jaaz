<template>
  <div class="flex items-center gap-2 min-w-0">
    <select
      class="h-8 flex-1 min-w-0 rounded-md border border-input bg-background px-2 text-xs"
      :value="sessionId"
      @change="onChange"
    >
      <option v-for="s in sessionList" :key="s.id" :value="s.id">
        {{ s.title || s.id.slice(0, 8) }}
      </option>
    </select>
    <button
      type="button"
      class="text-xs shrink-0 rounded-md border border-border px-2 py-1"
      @click="$emit('newChat')"
    >
      {{ t('chat.newChat') }}
    </button>
  </div>
</template>

<script setup lang="ts">
import type { Session } from '@/types/types'
import { useI18n } from 'vue-i18n'

const props = defineProps<{
  sessionList: Session[]
  sessionId: string
}>()

const emit = defineEmits<{
  select: [id: string]
  newChat: []
}>()

const { t } = useI18n()

function onChange(e: Event) {
  emit('select', (e.target as HTMLSelectElement).value)
}
</script>
