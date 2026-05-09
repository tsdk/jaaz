<template>
  <div class="px-3 py-2 bg-accent rounded-md border border-border text-xs min-w-[200px] shadow-sm">
    <div class="flex items-center gap-2 mb-2 font-medium">
      <BotIcon class="size-4" />
      <span>Agent</span>
    </div>
    <input
      type="text"
      placeholder="Name"
      class="w-full bg-transparent border border-input rounded px-2 py-1 mb-2"
    />
    <p class="text-muted-foreground mb-2">The description of the agent</p>
    <UiButton variant="outline" size="sm" class="w-full mb-2">+ Knowledge</UiButton>
    <UiButton variant="outline" size="sm" class="w-full">+ Tool</UiButton>
  </div>
</template>

<script setup lang="ts">
import { BotIcon } from 'lucide-vue-next'
import UiButton from '@/components/ui/UiButton.vue'
</script>
