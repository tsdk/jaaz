<template>
  <div
    class="pointer-events-auto absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-lg border border-primary/10 bg-primary-foreground/75 p-1 shadow-[0_5px_10px_rgba(0,0,0,0.08)] backdrop-blur-lg"
  >
    <template v-for="(tool, index) in tools" :key="index">
      <div
        v-if="tool === null"
        class="mx-0.5 h-6 w-px shrink-0 bg-primary/10"
      />
      <UiButton
        v-else
        variant="ghost"
        size="icon"
        type="button"
        class="size-8 shrink-0 rounded-md p-2 hover:bg-primary/5"
        :class="activeTool === tool ? 'bg-primary/10' : ''"
        :title="`${t(`canvas.tool.${tool}`)} (${toolShortcuts[tool]})`"
        @mousedown.prevent="setTool(tool)"
      >
        <component :is="toolIcons[tool]" class="size-4" />
      </UiButton>
    </template>
  </div>
</template>

<script setup lang="ts">
import UiButton from '@/components/ui/UiButton.vue'
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types'
import type { ToolType as ExcalidrawToolType } from '@excalidraw/excalidraw/types'
import {
  ArrowUpRight,
  Circle,
  Hand,
  Image,
  Minus,
  MousePointer2,
  Pencil,
  Square,
  Type,
} from 'lucide-vue-next'
import type { Component } from 'vue'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

type CanvasTool =
  | 'hand'
  | 'selection'
  | 'rectangle'
  | 'ellipse'
  | 'arrow'
  | 'line'
  | 'freedraw'
  | 'text'
  | 'image'

const props = defineProps<{
  api: ExcalidrawImperativeAPI
}>()

const { t } = useI18n()

const activeTool = ref<CanvasTool | undefined>(undefined)

const toolShortcuts: Record<CanvasTool, string> = {
  hand: 'H',
  selection: 'V',
  rectangle: 'R',
  ellipse: 'O',
  arrow: 'A',
  line: 'L',
  freedraw: 'P',
  text: 'T',
  image: '9',
}

const toolIcons: Record<CanvasTool, Component> = {
  hand: Hand,
  selection: MousePointer2,
  rectangle: Square,
  ellipse: Circle,
  arrow: ArrowUpRight,
  line: Minus,
  freedraw: Pencil,
  text: Type,
  image: Image,
}

const tools = computed(() =>
  [
    'hand',
    'selection',
    null,
    'rectangle',
    'ellipse',
    'arrow',
    'line',
    'freedraw',
    null,
    'text',
    'image',
  ] as (CanvasTool | null)[]
)

watch(
  () => props.api,
  (api, _prev, onCleanup) => {
    if (!api) return
    activeTool.value = api.getAppState().activeTool.type as CanvasTool
    const unsub = api.onChange((_elements, appState) => {
      activeTool.value = appState.activeTool.type as CanvasTool
    })
    onCleanup(() => unsub())
  },
  { immediate: true }
)

function setTool(tool: CanvasTool) {
  props.api?.setActiveTool({ type: tool as ExcalidrawToolType })
}
</script>
