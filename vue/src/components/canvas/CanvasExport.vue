<template>
  <div
    class="inline-flex -space-x-px rounded-md shadow-xs rtl:space-x-reverse"
  >
    <UiButton
      variant="outline"
      class="h-8 rounded-none border shadow-none first:rounded-s-md last:rounded-e-md"
      type="button"
      @click="handleExportImages"
    >
      <ImageDown class="size-4" />
      {{ t('canvas.exportImages') }}
    </UiButton>
  </div>
</template>

<script setup lang="ts">
import { useCanvasStore } from '@/stores/canvas'
import { saveAs } from 'file-saver'
import { ImageDown } from 'lucide-vue-next'
import JSZip from 'jszip'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'
import UiButton from '@/components/ui/UiButton.vue'

const { t } = useI18n()
const { excalidrawAPI } = storeToRefs(useCanvasStore())

function downloadImageFromUrl(imageUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.src = imageUrl
    image.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = image.width
      canvas.height = image.height
      const ctx = canvas.getContext('2d')
      ctx?.drawImage(image, 0, 0)
      resolve(canvas.toDataURL('image/png'))
    }
    image.onerror = () => reject(new Error('Failed to load image'))
  })
}

async function handleExportImages() {
  const api = excalidrawAPI.value
  if (!api) return
  const toastId = toast.loading(t('canvas.messages.exportingAssets'))
  try {
    const appState = api.getAppState()
    const elements = api.getSceneElements()

    const selectedIds = Object.keys(appState.selectedElementIds).filter(
      (id) => appState.selectedElementIds[id]
    )

    const images = elements.filter(
      (element) =>
        selectedIds.includes(element.id) &&
        (element.type === 'image' || element.type === 'embeddable')
    )

    if (images.length === 0) {
      toast.error(t('canvas.messages.nothingSelected'))
      return
    }

    const files = api.getFiles()

    const embeddableElements = images.filter((el) => el.type === 'embeddable')
    const imageElements = images.filter((el) => el.type === 'image')

    const videoUrls = embeddableElements
      .map((element) => {
        if ('link' in element && element.link) return element.link
        return null
      })
      .filter((url): url is string => url !== null)

    const imageUrls = imageElements
      .map((element) => {
        if ('fileId' in element && element.fileId) {
          const file = files[element.fileId]
          const u = file?.dataURL
          return u != null ? String(u) : null
        }
        return null
      })
      .filter((url): url is string => url != null && url.length > 0)

    if (imageUrls.length === 0 && videoUrls.length === 0) {
      toast.error(t('canvas.messages.nothingSelected'))
      return
    }

    const randomId = Math.random().toString(36).substring(2, 15)
    const packageName = `Asset-${randomId}.zip`

    if (imageUrls.length === 1 && videoUrls.length === 0) {
      const dataURL = await downloadImageFromUrl(imageUrls[0])
      saveAs(dataURL, `Asset-${randomId}.png`)
      return
    }

    if (videoUrls.length === 1 && imageUrls.length === 0) {
      const response = await fetch(videoUrls[0])
      const blob = await response.blob()
      saveAs(blob, `Asset-${randomId}.mp4`)
      return
    }

    const zip = new JSZip()

    await Promise.all(
      videoUrls.map(async (videoUrl, index) => {
        const response = await fetch(videoUrl)
        const blob = await response.blob()
        zip.file(`video-${index + 1}.mp4`, blob)
      })
    )

    await Promise.all(
      imageUrls.map(async (imageUrl, index) => {
        const dataURL = await downloadImageFromUrl(imageUrl)
        if (dataURL) {
          zip.file(
            `image-${index + 1}.png`,
            dataURL.replace('data:image/png;base64,', ''),
            { base64: true }
          )
        }
      })
    )

    const content = await zip.generateAsync({ type: 'blob' })
    saveAs(content, packageName)
  } catch {
    toast.error(t('canvas.messages.failedToExportImages'), { id: toastId })
  } finally {
    toast.dismiss(toastId)
  }
}
</script>
