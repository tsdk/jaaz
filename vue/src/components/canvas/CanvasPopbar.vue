<template>
  <div
    class="pointer-events-none absolute bottom-0 left-0 z-20 h-full w-full"
  >
    <div
      v-if="pos && (showAddToChat || showMagicGenerate)"
      class="pointer-events-none absolute z-20 flex -translate-x-1/2 items-center gap-1 transition-opacity duration-200"
      :style="{ left: `${pos.x}px`, top: `${pos.y + 5}px` }"
    >
      <div
        class="pointer-events-auto flex items-center gap-1 rounded-lg border border-primary/10 bg-primary-foreground/75 p-1 shadow-[0_5px_10px_rgba(0,0,0,0.08)] backdrop-blur-lg"
      >
        <UiButton
          v-if="showAddToChat"
          variant="ghost"
          size="sm"
          type="button"
          class="h-8 gap-1 px-2"
          @click="handleAddToChat"
        >
          {{ t('canvas.popbar.addToChat') }}
          <span class="text-muted-foreground text-xs">⌘↵</span>
        </UiButton>
        <UiButton
          v-if="showMagicGenerate"
          variant="ghost"
          size="sm"
          type="button"
          class="h-8 gap-1 px-2"
          @click="handleMagicGenerate"
        >
          {{ t('canvas.popbar.magicGenerate') }}
          <span class="text-muted-foreground text-xs">⌘B</span>
        </UiButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { eventBus, type TCanvasAddImagesToChatEvent } from '@/lib/event'
import { exportToCanvas } from '@excalidraw/excalidraw'
import type {
  ExcalidrawImageElement,
  OrderedExcalidrawElement,
} from '@excalidraw/excalidraw/element/types'
import { useCanvasStore } from '@/stores/canvas'
import { storeToRefs } from 'pinia'
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'
import UiButton from '@/components/ui/UiButton.vue'

const { t } = useI18n()
const canvasStore = useCanvasStore()
const { excalidrawAPI } = storeToRefs(canvasStore)

const pos = ref<{ x: number; y: number } | null>(null)
const showAddToChat = ref(false)
const showMagicGenerate = ref(false)

const selectedImagesPayload = ref<TCanvasAddImagesToChatEvent>([])
const selectedElementsPayload = ref<OrderedExcalidrawElement[]>([])

let unsubChange: (() => void) | undefined

function syncFromApi() {
  unsubChange?.()
  unsubChange = undefined
  const api = excalidrawAPI.value
  if (!api) {
    pos.value = null
    showAddToChat.value = false
    showMagicGenerate.value = false
    return
  }
  unsubChange = api.onChange((elements, appState, files) => {
    const selectedIds = appState.selectedElementIds
    if (Object.keys(selectedIds).length === 0) {
      pos.value = null
      showAddToChat.value = false
      showMagicGenerate.value = false
      return
    }

    const selectedImages = elements.filter(
      (element) => element.type === 'image' && selectedIds[element.id]
    ) as ExcalidrawImageElement[]

    const hasSelectedImages = selectedImages.length > 0
    showAddToChat.value = hasSelectedImages

    const selectedCount = Object.keys(selectedIds).length
    showMagicGenerate.value = selectedCount >= 2

    if (!hasSelectedImages && selectedCount < 2) {
      pos.value = null
      return
    }

    selectedImagesPayload.value = selectedImages
      .filter((image) => image.fileId && files[image.fileId]?.dataURL)
      .map((image) => {
        const file = files[image.fileId!]
        const isBase64 = file.dataURL.startsWith('data:')
        const id = isBase64 ? file.id : file.dataURL.split('/').at(-1)!
        return {
          fileId: id,
          base64: isBase64 ? file.dataURL : undefined,
          width: image.width,
          height: image.height,
        }
      })

    selectedElementsPayload.value = elements.filter(
      (element) => selectedIds[element.id] && element.index !== null
    ) as OrderedExcalidrawElement[]

    let centerX: number
    let bottomY: number

    if (hasSelectedImages) {
      centerX =
        selectedImages.reduce((acc, image) => acc + image.x + image.width / 2, 0) /
        selectedImages.length
      bottomY = selectedImages.reduce(
        (acc, image) => Math.max(acc, image.y + image.height),
        Number.NEGATIVE_INFINITY
      )
    } else {
      const selectedElements = elements.filter((element) => selectedIds[element.id])
      centerX =
        selectedElements.reduce(
          (acc, element) => acc + element.x + (element.width || 0) / 2,
          0
        ) / selectedElements.length
      bottomY = selectedElements.reduce(
        (acc, element) => Math.max(acc, element.y + (element.height || 0)),
        Number.NEGATIVE_INFINITY
      )
    }

    const scrollX = appState.scrollX
    const scrollY = appState.scrollY
    const zoom = appState.zoom.value
    const offsetX = (scrollX + centerX) * zoom
    const offsetY = (scrollY + bottomY) * zoom
    pos.value = { x: offsetX, y: offsetY }
  })
}

watch(excalidrawAPI, syncFromApi, { immediate: true })

function handleAddToChat() {
  const api = excalidrawAPI.value
  eventBus.emit('Canvas::AddImagesToChat', selectedImagesPayload.value)
  api?.updateScene({
    appState: { selectedElementIds: {} },
  })
}

async function handleMagicGenerate() {
  const api = excalidrawAPI.value
  if (!api) return

  const appState = api.getAppState()
  const selectedIds = appState.selectedElementIds
  if (Object.keys(selectedIds).length === 0) return

  try {
    const files = api.getFiles()
    const canvas = await exportToCanvas({
      elements: selectedElementsPayload.value,
      appState: {
        ...appState,
        selectedElementIds: selectedIds,
      },
      files,
      mimeType: 'image/png',
      maxWidthOrHeight: 2048,
      quality: 1,
    })

    const base64 = canvas.toDataURL('image/png', 0.8)

    eventBus.emit('Canvas::MagicGenerate', {
      fileId: `magic-${Date.now()}`,
      base64,
      width: canvas.width,
      height: canvas.height,
      timestamp: new Date().toISOString(),
    })

    api.updateScene({
      appState: { selectedElementIds: {} },
    })
  } catch (e) {
    toast.error(String(e))
  }
}

function onKeyDown(e: KeyboardEvent) {
  const metaOrCtrl = e.metaKey || e.ctrlKey
  if (metaOrCtrl && e.key === 'Enter' && showAddToChat.value) {
    e.preventDefault()
    handleAddToChat()
  }
  if (metaOrCtrl && (e.key === 'b' || e.key === 'B') && showMagicGenerate.value) {
    e.preventDefault()
    void handleMagicGenerate()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
  unsubChange?.()
})
</script>
