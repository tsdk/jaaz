<template>
  <div class="relative h-full min-h-[400px] w-full excalidraw-host">
    <ExcalidrawVue
      :key="version"
      class="h-full w-full"
      :canvasId="canvasId"
      :initialSnapshot="snapshot"
      :langCode="langCode"
      :themeMode="themeMode"
      :onReady="onExcalidrawReady"
    />
    <CanvasToolMenu v-if="excalidrawApi" :api="excalidrawApi" />
    <CanvasViewMenu v-if="excalidrawApi" :api="excalidrawApi" />
    <CanvasPopbar />
  </div>
</template>

<script setup lang="ts">
/**
 * Vue 壳 + veaury：将 React 版 Excalidraw 嵌入画布，保持与后端 CanvasData JSON 一致。
 */
import CanvasPopbar from '@/components/canvas/CanvasPopbar.vue'
import CanvasToolMenu from '@/components/canvas/CanvasToolMenu.vue'
import CanvasViewMenu from '@/components/canvas/CanvasViewMenu.vue'
import ExcalidrawCanvas from '@/react_app/ExcalidrawCanvas'
import { useCanvasStore } from '@/stores/canvas'
import type { CanvasData } from '@/types/types'
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types'
import { applyReactInVue } from 'veaury'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const ExcalidrawVue = applyReactInVue(ExcalidrawCanvas)

const excalidrawApi = ref<ExcalidrawImperativeAPI | null>(null)
const canvasStore = useCanvasStore()

function onExcalidrawReady(api: ExcalidrawImperativeAPI | null) {
  excalidrawApi.value = api
  canvasStore.setExcalidrawAPI(api)
}

defineProps<{
  canvasId: string
  snapshot: CanvasData | null
  version: number
}>()

const { locale } = useI18n()

/** 与顶部 ThemeButton 写入的 documentElement class 同步（不再单独使用 vueuse useDark 存储键） */
const isDark = ref(false)

function syncDarkFromDom() {
  isDark.value = document.documentElement.classList.contains('dark')
}

let themeObserver: MutationObserver | null = null

onMounted(() => {
  syncDarkFromDom()
  themeObserver = new MutationObserver(syncDarkFromDom)
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  })
})

onUnmounted(() => {
  themeObserver?.disconnect()
  canvasStore.setExcalidrawAPI(null)
})

const langCode = computed(() => String(locale.value))

const themeMode = computed<'light' | 'dark'>(() =>
  isDark.value ? 'dark' : 'light'
)
</script>
