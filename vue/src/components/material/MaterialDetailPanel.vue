<template>
  <!-- 底部信息条（对齐 React 侧内嵌详情） -->
  <div
    v-if="variant === 'panel' && file"
    class="relative mt-6 rounded-lg border border-border bg-card p-4 shadow-sm"
  >
    <button
      type="button"
      class="absolute right-3 top-3 rounded-md p-1 text-muted-foreground hover:bg-muted"
      :aria-label="t('settings.close')"
      @click="emit('close')"
    >
      <X class="size-4" />
    </button>
    <div class="grid gap-6 md:grid-cols-2 pr-8">
      <div class="space-y-4">
        <div
          class="flex max-h-[min(50vh,420px)] items-center justify-center overflow-hidden rounded-lg bg-muted/80"
        >
          <img
            v-if="previewKind === 'image'"
            :src="previewUrl"
            class="max-h-[min(50vh,420px)] max-w-full object-contain"
            alt=""
            @load="onImgLoad"
          />
          <video
            v-else-if="previewKind === 'video'"
            :src="previewUrl"
            class="max-h-[min(50vh,420px)] max-w-full"
            controls
            playsinline
          />
          <FileIcon v-else class="size-16 text-muted-foreground" />
        </div>
        <div class="flex gap-2">
          <button
            type="button"
            class="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
            @click="emitAddToChat"
          >
            <MessageCirclePlus class="size-4" />
            {{ t('canvas.popbar.addToChat') }}
          </button>
        </div>
      </div>
      <div class="max-h-[min(60vh,520px)] space-y-4 overflow-y-auto">
        <div>
          <h4 class="mb-2 font-medium">{{ t('canvas.basicInfo') }}</h4>
          <dl class="space-y-3 text-sm">
            <div class="flex justify-between gap-4">
              <dt class="shrink-0 text-muted-foreground">{{ t('canvas.fileName') }}</dt>
              <dd class="break-all text-right font-semibold">{{ file?.name }}</dd>
            </div>
            <div class="flex justify-between gap-4">
              <dt class="shrink-0 text-muted-foreground">{{ t('canvas.fileSize') }}</dt>
              <dd>{{ formatBytes(displaySize ?? 0) }}</dd>
            </div>
            <div class="flex justify-between gap-4">
              <dt class="shrink-0 text-muted-foreground">{{ t('canvas.modifiedTime') }}</dt>
              <dd>{{ formatDateTime(displayMtime ?? 0) }}</dd>
            </div>
            <div v-if="dimensionsText" class="flex justify-between gap-4">
              <dt class="shrink-0 text-muted-foreground">{{ t('canvas.dimensions') }}</dt>
              <dd>{{ dimensionsText }}</dd>
            </div>
          </dl>
        </div>
        <div>
          <div class="mb-2 text-xs font-medium text-muted-foreground">{{ t('canvas.filePath') }}</div>
          <div
            class="break-all rounded-lg border border-border bg-muted/40 px-3 py-2 font-mono text-xs text-muted-foreground"
          >
            {{ file?.path }}
          </div>
        </div>
        <div v-if="pngSectionVisible">
          <h4 class="mb-2 font-medium">{{ t('canvas.pngMetadata') }}</h4>
          <div class="max-h-64 space-y-2 overflow-y-auto rounded-lg bg-muted/40 p-3 text-sm">
            <div
              v-for="([key, value], idx) in pngEntries"
              :key="idx"
              class="border-b border-border pb-2 last:border-0"
            >
              <div class="flex items-start justify-between gap-2">
                <span class="min-w-0 flex-shrink-0 font-medium text-muted-foreground">{{ key }}:</span>
                <div class="min-w-0 flex-1 text-right">
                  <pre
                    v-if="typeof value === 'object' && value !== null"
                    class="overflow-x-auto rounded border bg-background p-2 text-xs"
                    >{{ JSON.stringify(value, null, 2) }}</pre
                  >
                  <span v-else class="break-all">{{ String(value) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 弹窗详情 -->
  <DialogRoot v-else-if="variant === 'dialog'" :open="props.open" @update:open="emit('update:open', $event)">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-[80] bg-black/40" />
      <DialogContent
        class="fixed left-1/2 top-1/2 z-[90] flex max-h-[90vh] w-[min(96vw,840px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border border-border bg-background p-0 shadow-xl md:max-h-[85vh] md:flex-row"
      >
        <DialogTitle class="sr-only">{{ file?.name }}</DialogTitle>

        <DialogClose as-child>
          <button
            type="button"
            class="absolute right-3 top-3 z-10 rounded-md p-1.5 text-muted-foreground hover:bg-muted"
            :aria-label="t('settings.close')"
          >
            <X class="size-5" />
          </button>
        </DialogClose>

        <div
          class="flex min-h-[220px] w-full items-center justify-center bg-muted/50 p-8 md:w-[45%] md:min-h-0"
        >
          <div
            class="flex max-h-[min(50vh,420px)] w-full max-w-full items-center justify-center overflow-hidden rounded-xl bg-muted/80"
          >
            <img
              v-if="previewKind === 'image'"
              :src="previewUrl"
              class="max-h-[min(50vh,420px)] max-w-full object-contain"
              alt=""
              @load="onImgLoad"
            />
            <video
              v-else-if="previewKind === 'video'"
              :src="previewUrl"
              class="max-h-[min(50vh,420px)] max-w-full"
              controls
              playsinline
            />
            <FileIcon class="size-16 text-muted-foreground" v-else />
          </div>
        </div>

        <div
          class="flex max-h-[50vh] flex-1 flex-col overflow-y-auto border-t border-border p-6 md:max-h-none md:border-l md:border-t-0"
        >
          <button
            type="button"
            class="mb-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-muted/50 px-3 py-2 text-sm font-medium hover:bg-muted md:mx-auto md:mb-6 md:w-auto md:border-primary/30 md:bg-primary/10"
            @click="emitAddToChat"
          >
            <MessageCirclePlus class="size-4" />
            {{ t('canvas.popbar.addToChat') }}
          </button>
          <h3 class="mb-4 text-base font-bold text-foreground">
            {{ t('canvas.basicInfo') }}
          </h3>
          <dl class="space-y-3 text-sm">
            <div class="flex justify-between gap-4">
              <dt class="shrink-0 text-muted-foreground">{{ t('canvas.fileName') }}</dt>
              <dd class="break-all text-right font-semibold">{{ file?.name }}</dd>
            </div>
            <div class="flex justify-between gap-4">
              <dt class="shrink-0 text-muted-foreground">{{ t('canvas.fileSize') }}</dt>
              <dd>{{ formatBytes(displaySize ?? 0) }}</dd>
            </div>
            <div class="flex justify-between gap-4">
              <dt class="shrink-0 text-muted-foreground">{{ t('canvas.modifiedTime') }}</dt>
              <dd>{{ formatDateTime(displayMtime ?? 0) }}</dd>
            </div>
            <div v-if="dimensionsText" class="flex justify-between gap-4">
              <dt class="shrink-0 text-muted-foreground">{{ t('canvas.dimensions') }}</dt>
              <dd>{{ dimensionsText }}</dd>
            </div>
          </dl>
          <div class="mt-6 space-y-1">
            <div class="text-xs font-medium text-muted-foreground">{{ t('canvas.filePath') }}</div>
            <div
              class="break-all rounded-lg border border-border bg-muted/40 px-3 py-2 font-mono text-xs text-muted-foreground"
            >
              {{ file?.path }}
            </div>
          </div>
          <div v-if="pngSectionVisible" class="mt-6">
            <h4 class="mb-2 font-medium">{{ t('canvas.pngMetadata') }}</h4>
            <div class="max-h-64 space-y-2 overflow-y-auto rounded-lg bg-muted/40 p-3 text-sm">
              <div
                v-for="([key, value], idx) in pngEntries"
                :key="idx"
                class="border-b border-border pb-2 last:border-0"
              >
                <div class="flex items-start justify-between gap-2">
                  <span class="min-w-0 flex-shrink-0 font-medium text-muted-foreground">{{ key }}:</span>
                  <div class="min-w-0 flex-1 text-right">
                    <pre
                      v-if="typeof value === 'object' && value !== null"
                      class="overflow-x-auto rounded border bg-background p-2 text-xs"
                      >{{ JSON.stringify(value, null, 2) }}</pre
                    >
                    <span v-else class="break-all">{{ String(value) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script setup lang="ts">
import { getFileInfoApi } from '@/api/settings'
import { getFileServiceUrl } from '@/api/settings'
import { formatBytes, formatDateTime } from '@/lib/formatFile'
import { readPNGMetadata } from '@/utils/pngMetadata'
import {
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'radix-vue'
import { File as FileIcon, MessageCirclePlus, X } from 'lucide-vue-next'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

export type DetailFile = {
  name: string
  path: string
  type?: string
  size?: number
  mtime?: number
}

const props = withDefaults(
  defineProps<{
    open?: boolean
    file: DetailFile | null
    variant?: 'dialog' | 'panel'
  }>(),
  { open: false, variant: 'dialog' }
)

const emit = defineEmits<{
  'update:open': [value: boolean]
  close: []
  'add-to-chat': [file: DetailFile]
}>()

const { t } = useI18n()

const remoteSize = ref<number | undefined>()
const remoteMtime = ref<number | undefined>()
const imgW = ref(0)
const imgH = ref(0)
const pngMeta = ref<{
  success: boolean
  has_metadata: boolean
  metadata: Record<string, unknown>
} | null>(null)

const previewUrl = computed(() =>
  props.file ? getFileServiceUrl(props.file.path) : ''
)

const previewKind = computed<'image' | 'video' | 'other'>(() => {
  const ty = props.file?.type?.toLowerCase() ?? ''
  if (ty === 'image' || /\.(png|jpe?g|gif|webp|bmp|ico|svg)$/i.test(props.file?.name ?? '')) {
    return 'image'
  }
  if (ty === 'video') return 'video'
  return 'other'
})

const displaySize = computed(() => remoteSize.value ?? props.file?.size)
const displayMtime = computed(() => remoteMtime.value ?? props.file?.mtime)

const dimensionsText = computed(() => {
  if (previewKind.value !== 'image' || !imgW.value || !imgH.value) return ''
  return `${imgW.value} × ${imgH.value}`
})

const pngEntries = computed(() => {
  const m = pngMeta.value?.metadata
  if (!m) return [] as [string, unknown][]
  return Object.entries(m).filter(([key]) => !['width', 'height', 'mode'].includes(key))
})

const pngSectionVisible = computed(
  () =>
    !!(
      pngMeta.value?.success &&
      pngMeta.value.has_metadata &&
      pngEntries.value.length > 0
    )
)

function onImgLoad(e: Event) {
  const el = e.target as HTMLImageElement
  imgW.value = el.naturalWidth
  imgH.value = el.naturalHeight
}

function emitAddToChat() {
  if (props.file) emit('add-to-chat', props.file)
}

watch(
  () => [props.file?.path, props.open, props.variant] as const,
  async () => {
    const path = props.file?.path
    const variant = props.variant
    const open = props.open
    remoteSize.value = undefined
    remoteMtime.value = undefined
    imgW.value = 0
    imgH.value = 0
    pngMeta.value = null
    if (!path) return
    if (variant === 'dialog' && !open) return
    try {
      const info = (await getFileInfoApi(path)) as {
        size?: number
        mtime?: number
      }
      if (info.size != null) remoteSize.value = info.size
      if (info.mtime != null) remoteMtime.value = info.mtime
    } catch {
      /* ignore */
    }
    if (path.toLowerCase().endsWith('.png')) {
      try {
        const r = await readPNGMetadata(getFileServiceUrl(path))
        pngMeta.value = {
          success: r.success,
          has_metadata: r.has_metadata,
          metadata: r.metadata as Record<string, unknown>,
        }
      } catch {
        pngMeta.value = null
      }
    }
  },
  { immediate: true }
)

watch(
  () => props.open,
  (o) => {
    if (!o) {
      imgW.value = 0
      imgH.value = 0
    }
  }
)
</script>
