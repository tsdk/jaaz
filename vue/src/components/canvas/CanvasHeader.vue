<template>
  <TopMenu>
    <template #middle>
      <input
        class="h-7 w-fit max-w-[min(100%,320px)] border-none bg-transparent text-center text-sm text-muted-foreground shadow-none transition-all hover:bg-primary-foreground"
        :value="canvasName"
        @input="$emit('update:canvasName', ($event.target as HTMLInputElement).value)"
        @blur="$emit('saveName')"
      />
    </template>
    <template #right>
      <CanvasExport />
    </template>
  </TopMenu>
</template>

<script setup lang="ts">
import CanvasExport from '@/components/canvas/CanvasExport.vue'
import TopMenu from '@/components/layout/TopMenu.vue'

defineProps<{ canvasName: string }>()
defineEmits<{
  'update:canvasName': [v: string]
  saveName: []
}>()
</script>
