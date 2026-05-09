<template>
  <div class="space-y-2">
    <template v-if="typeof message.content === 'string'">
      <div class="whitespace-pre-wrap">{{ message.content }}</div>
    </template>
    <template v-else-if="Array.isArray(message.content)">
      <div
        v-for="(c, i) in message.content"
        :key="i"
        class="space-y-1"
      >
        <img
          v-if="c.type === 'image_url'"
          :src="c.image_url.url"
          class="max-w-full rounded-md border"
          alt=""
        />
        <div v-else-if="c.type === 'text'" class="whitespace-pre-wrap">
          {{ c.text }}
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { Message } from '@/types/types'

defineProps<{
  message: Message
}>()
</script>
