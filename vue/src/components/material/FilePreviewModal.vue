<template>
  <div
    v-if="open"
    class="fixed inset-0 z-[100] flex items-center justify-center bg-black/75"
    @keydown.esc="emit('close')"
    @click.self="emit('close')"
  >
    <div
      class="mx-4 flex max-h-[95vh] w-full max-w-7xl flex-col rounded-xl border border-border bg-background shadow-2xl"
      @click.stop
    >
      <div class="flex items-center justify-between gap-2 border-b border-border p-4">
        <div class="flex min-w-0 items-center gap-3">
          <h2 class="truncate text-xl font-bold">{{ fileName }}</h2>
          <span
            v-if="fileInfo?.size != null"
            class="shrink-0 rounded bg-muted px-2 py-1 text-sm text-muted-foreground"
          >
            {{ formatFileSize(fileInfo.size) }}
          </span>
        </div>
        <div class="flex shrink-0 items-center gap-1">
          <template v-if="fileType === 'image'">
            <button
              type="button"
              class="rounded-lg p-2 hover:bg-muted"
              title="缩小"
              @click="zoomOut"
            >
              <ZoomOut class="size-4" />
            </button>
            <button type="button" class="rounded-lg px-3 py-1 text-sm hover:bg-muted" @click="resetZoom">
              {{ Math.round(zoom * 100) }}%
            </button>
            <button
              type="button"
              class="rounded-lg p-2 hover:bg-muted"
              title="放大"
              @click="zoomIn"
            >
              <ZoomIn class="size-4" />
            </button>
          </template>
          <button
            type="button"
            class="rounded-lg p-2 hover:bg-muted"
            :class="showInfo ? 'bg-blue-100 dark:bg-blue-950 text-blue-600' : ''"
            title="文件信息"
            @click="showInfo = !showInfo"
          >
            <Info class="size-4" />
          </button>
          <button type="button" class="rounded-lg p-2 hover:bg-muted" title="复制路径" @click="copyPath">
            <Copy class="size-4" />
          </button>
          <button type="button" class="rounded-lg p-2 hover:bg-muted" title="下载" @click="download">
            <Download class="size-4" />
          </button>
          <button type="button" class="rounded-lg p-2 hover:bg-muted" @click="emit('close')">
            <X class="size-4" />
          </button>
        </div>
      </div>

      <div class="flex min-h-0 flex-1 overflow-hidden">
        <div class="flex flex-1 items-center justify-center overflow-auto p-4">
          <div v-if="loading" class="text-center text-muted-foreground">
            <div class="mx-auto mb-4 size-12 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p>加载中…</p>
          </div>
          <div v-else-if="error" class="text-center text-destructive">{{ error }}</div>
          <img
            v-else-if="fileType === 'image'"
            :src="fileUrl"
            :alt="fileName"
            class="max-h-[min(70vh,800px)] max-w-full object-contain transition-transform duration-200"
            :style="{ transform: `scale(${zoom})` }"
            @error="error = '图片加载失败'"
          />
          <video
            v-else-if="fileType === 'video'"
            :src="fileUrl"
            controls
            class="max-h-full max-w-full"
            :style="{ transform: `scale(${zoom})` }"
            @error="error = '视频加载失败'"
          />
        </div>

        <div
          v-if="showInfo && fileInfo"
          class="w-80 shrink-0 overflow-y-auto border-l border-border bg-muted/30 p-4"
        >
          <h3 class="mb-4 text-lg font-bold">文件信息</h3>
          <div class="space-y-3 text-sm">
            <div>
              <div class="font-medium text-muted-foreground">文件名</div>
              <p class="break-all">{{ fileInfo.name }}</p>
            </div>
            <div>
              <div class="font-medium text-muted-foreground">路径</div>
              <p class="break-all">{{ fileInfo.path }}</p>
            </div>
            <div>
              <div class="font-medium text-muted-foreground">类型</div>
              <p>{{ fileInfo.mime_type }}</p>
            </div>
            <div>
              <div class="font-medium text-muted-foreground">大小</div>
              <p>{{ formatFileSize(fileInfo.size) }}</p>
            </div>
            <div>
              <div class="font-medium text-muted-foreground">修改时间</div>
              <p>{{ formatDate(fileInfo.mtime) }}</p>
            </div>
            <div>
              <div class="font-medium text-muted-foreground">创建时间</div>
              <p>{{ formatDate(fileInfo.ctime) }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { getFileInfoApi, getFileServiceUrl } from '@/api/settings'
import { Copy, Download, Info, X, ZoomIn, ZoomOut } from 'lucide-vue-next'
import { computed, ref, watch } from 'vue'

type FileInfo = {
  name: string
  path: string
  type: string
  size: number
  mtime: number
  ctime: number
  is_directory: boolean
  is_media: boolean
  mime_type: string
}

const props = defineProps<{
  open: boolean
  filePath: string
  fileName: string
  fileType: string
}>()

const emit = defineEmits<{
  close: []
}>()

const fileUrl = computed(() =>
  props.filePath ? getFileServiceUrl(props.filePath) : ''
)

const loading = ref(false)
const error = ref<string | null>(null)
const fileInfo = ref<FileInfo | null>(null)
const zoom = ref(1)
const showInfo = ref(false)

function formatFileSize(bytes: number) {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
}

function formatDate(timestamp: number) {
  return new Date(timestamp * 1000).toLocaleString()
}

function zoomIn() {
  zoom.value = Math.min(zoom.value + 0.25, 5)
}

function zoomOut() {
  zoom.value = Math.max(zoom.value - 0.25, 0.25)
}

function resetZoom() {
  zoom.value = 1
}

function copyPath() {
  if (props.filePath) void navigator.clipboard.writeText(props.filePath)
}

function download() {
  const link = document.createElement('a')
  link.href = fileUrl.value
  link.download = props.fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

watch(
  () => [props.open, props.filePath] as const,
  async ([isOpen, path]) => {
    if (!isOpen || !path) {
      fileInfo.value = null
      error.value = null
      zoom.value = 1
      showInfo.value = false
      return
    }
    loading.value = true
    error.value = null
    try {
      fileInfo.value = (await getFileInfoApi(path)) as FileInfo
    } catch {
      error.value = '加载文件信息失败'
      fileInfo.value = null
    } finally {
      loading.value = false
    }
  },
  { immediate: true }
)
</script>
