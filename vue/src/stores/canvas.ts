import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types'
import { defineStore } from 'pinia'
import { ref } from 'vue'

/** 对齐 react zustand canvas store：导出 / 浮动条等依赖 excalidrawAPI */
export const useCanvasStore = defineStore('canvas', () => {
  const canvasId = ref('')
  const excalidrawAPI = ref<ExcalidrawImperativeAPI | null>(null)

  function setCanvasId(id: string) {
    canvasId.value = id
  }

  function setExcalidrawAPI(api: ExcalidrawImperativeAPI | null) {
    excalidrawAPI.value = api
  }

  return { canvasId, excalidrawAPI, setCanvasId, setExcalidrawAPI }
})
