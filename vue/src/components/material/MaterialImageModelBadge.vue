<template>
  <div
    v-if="isPng && (isLoading || modelInfo)"
    :class="
      props.variant === 'grid'
        ? 'absolute top-2 left-2 z-10 max-w-[calc(100%-1rem)] truncate rounded-full bg-blue-600/90 px-2 py-1 text-xs text-white shadow-lg backdrop-blur-sm'
        : 'max-w-16 truncate rounded-full bg-blue-600/90 px-1.5 py-0.5 text-[10px] text-white shadow-lg backdrop-blur-sm'
    "
  >
    <div
      v-if="isLoading"
      :class="props.variant === 'grid' ? 'flex items-center gap-1' : 'flex items-center gap-0.5'"
    >
      <div
        class="animate-spin rounded-full border border-white border-t-transparent"
        :class="props.variant === 'grid' ? 'size-3' : 'size-2'"
      />
      <span v-if="props.variant === 'grid'">Loading…</span>
    </div>
    <span v-else-if="modelInfo" :title="modelInfo">{{ modelInfo }}</span>
  </div>
</template>

<script setup lang="ts">
import { getFileServiceUrl } from '@/api/settings'
import { readPNGMetadata } from '@/utils/pngMetadata'
import { computed, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    filePath: string
    fileName: string
    variant?: 'grid' | 'list'
  }>(),
  { variant: 'grid' }
)

const isPng = computed(() => props.fileName.toLowerCase().endsWith('.png'))
const modelInfo = ref<string | null>(null)
const isLoading = ref(false)

function extractModel(metadata: Record<string, unknown>): string | null {
  const modelKeys = [
    'model',
    'Model',
    'checkpoint',
    'Checkpoint',
    'model_name',
    'Model Name',
    'sd_model_name',
    'Model used',
    'model_used',
  ]
  for (const key of modelKeys) {
    if (metadata[key] != null) {
      return String(metadata[key])
    }
  }
  const paramKeys = ['parameters', 'Parameters', 'params', 'generation_params']
  for (const key of paramKeys) {
    const v = metadata[key]
    if (typeof v === 'string') {
      const modelMatch = v.match(/(?:model|Model):\s*([^,\n]+)/i)
      if (modelMatch) return modelMatch[1].trim()
    }
  }
  return null
}

function cleanModel(raw: string): string {
  let cleanModel = raw
  if (cleanModel.includes('/')) cleanModel = cleanModel.split('/').pop() || cleanModel
  if (cleanModel.includes('\\')) cleanModel = cleanModel.split('\\').pop() || cleanModel
  cleanModel = cleanModel.replace(/\.(ckpt|safetensors|pt|pth)$/i, '')
  return cleanModel
}

watch(
  () => [props.filePath, props.fileName] as const,
  async () => {
    modelInfo.value = null
    if (!isPng.value) return
    isLoading.value = true
    try {
      const result = await readPNGMetadata(getFileServiceUrl(props.filePath))
      if (result.success && result.has_metadata) {
        const extracted = extractModel(result.metadata)
        if (extracted) modelInfo.value = cleanModel(extracted)
      }
    } catch {
      /* ignore */
    } finally {
      isLoading.value = false
    }
  },
  { immediate: true }
)
</script>
