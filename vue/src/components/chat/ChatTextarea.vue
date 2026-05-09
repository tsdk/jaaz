<template>
  <div
    :class="
      cn(
        'relative flex w-full cursor-text flex-col items-center gap-5 rounded-2xl border border-primary/20 bg-background/80 p-3 text-foreground backdrop-blur-xl transition-colors hover:border-primary/40',
        props.class
      )
    "
    @click="focusTa"
  >
    <div v-if="images.length" class="flex w-full flex-wrap items-center gap-2">
      <div v-for="im in images" :key="im.file_id" class="relative size-10">
        <img
          :src="`/api/file/${im.file_id}`"
          class="size-full rounded-md object-cover"
          draggable="false"
        />
        <button
          type="button"
          class="absolute -right-1 -top-1 size-4 rounded-full bg-secondary text-xs"
          @click.stop="images = images.filter((i) => i.file_id !== im.file_id)"
        >
          ×
        </button>
      </div>
    </div>

    <textarea
      ref="taRef"
      v-model="prompt"
      rows="3"
      class="w-full resize-none border-none bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
      :placeholder="t('chat.textarea.placeholder')"
      @keydown.enter.exact.prevent="sendPrompt"
    />

    <div class="flex w-full min-w-0 items-center justify-between gap-2">
      <div class="flex max-w-[calc(100%-50px)] flex-wrap items-center gap-2">
        <input ref="fileRef" type="file" accept="image/*" multiple class="hidden" @change="onPick" />
        <UiButton
          variant="outline"
          size="sm"
          type="button"
          class="h-8 shrink-0 px-2.5"
          @click.stop="fileRef?.click()"
        >
          <Plus class="size-4" />
        </UiButton>

        <ModelSelectorV3 v-if="textModels.length" />

        <!-- 宽高比 -->
        <DropdownMenuRoot>
          <DropdownMenuTrigger as-child>
            <UiButton
              variant="outline"
              size="sm"
              type="button"
              class="flex h-8 shrink-0 items-center gap-1 px-2.5"
            >
              <RectangleVertical class="size-4 shrink-0" />
              <span class="text-sm leading-none">{{ selectedAspectRatio }}</span>
              <ChevronDown class="size-3 shrink-0 opacity-50" />
            </UiButton>
          </DropdownMenuTrigger>
          <DropdownMenuPortal>
            <DropdownMenuContent align="start" side="top" :side-offset="8" class="z-[90] w-32 rounded-lg border border-border bg-popover p-1 shadow-md">
              <DropdownMenuItem
                v-for="ratio in aspectRatios"
                :key="ratio"
                class="flex cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-sm outline-none hover:bg-muted"
                @select.prevent="selectedAspectRatio = ratio"
              >
                <span>{{ ratio }}</span>
                <span
                  v-if="selectedAspectRatio === ratio"
                  class="size-2 shrink-0 rounded-full bg-primary"
                />
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenuPortal>
        </DropdownMenuRoot>

        <!-- 数量 -->
        <div ref="quantitySliderRef" class="relative">
          <UiButton
            variant="outline"
            size="sm"
            type="button"
            class="flex h-8 shrink-0 items-center gap-1 px-2.5"
            @click.stop="showQuantitySlider = !showQuantitySlider"
          >
            <Hash class="size-4 shrink-0" />
            <span class="text-sm leading-none">{{ quantity }}</span>
            <ChevronDown class="size-3 shrink-0 opacity-50" />
          </UiButton>
          <Transition
            enter-active-class="transition duration-150 ease-out"
            enter-from-class="translate-y-2.5 scale-95 opacity-0"
            enter-to-class="translate-y-0 scale-100 opacity-100"
            leave-active-class="transition duration-150 ease-in"
            leave-from-class="translate-y-0 scale-100 opacity-100"
            leave-to-class="translate-y-2.5 scale-95 opacity-0"
          >
            <div
              v-if="showQuantitySlider"
              class="absolute bottom-full left-0 z-[90] mb-2 min-w-48 rounded-lg border border-border bg-background p-4 shadow-lg"
            >
              <div class="flex flex-col gap-3">
                <div class="flex items-center justify-between">
                  <span class="text-sm font-medium">{{ t('chat.textarea.quantity') }}</span>
                  <span class="text-sm text-muted-foreground">{{ quantity }}</span>
                </div>
                <div class="flex items-center gap-3">
                  <span class="text-xs text-muted-foreground">1</span>
                  <input
                    v-model.number="quantity"
                    type="range"
                    min="1"
                    :max="MAX_QUANTITY"
                    class="h-2 flex-1 cursor-pointer appearance-none rounded-lg bg-muted accent-primary [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-primary [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:shadow-sm"
                  />
                  <span class="text-xs text-muted-foreground">{{ MAX_QUANTITY }}</span>
                </div>
              </div>
            </div>
          </Transition>
        </div>
      </div>

      <UiButton
        v-if="pending"
        variant="default"
        size="sm"
        type="button"
        class="h-8 w-8 shrink-0 p-0"
        @click.stop="$emit('cancel')"
      >
        <span class="text-[10px] leading-none">■</span>
      </UiButton>
      <UiButton
        v-else
        variant="default"
        size="sm"
        type="button"
        class="h-8 w-8 shrink-0 p-0"
        :disabled="!canSend"
        @click.stop="sendPrompt"
      >
        <ArrowUp class="size-4" />
      </UiButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { uploadImage } from '@/api/upload'
import { eventBus, type TCanvasAddImagesToChatEvent, type TMaterialAddImagesToChatEvent } from '@/lib/event'
import { cn, dataURLToFile } from '@/lib/utils'
import type { Message, MessageContent } from '@/types/types'
import { useConfigsStore } from '@/stores/configs'
import { useAuthStore } from '@/stores/auth'
import { storeToRefs } from 'pinia'
import { onClickOutside } from '@vueuse/core'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'
import ModelSelectorV3 from '@/components/chat/ModelSelectorV3.vue'
import UiButton from '@/components/ui/UiButton.vue'
import type { ModelInfo, ToolInfo } from '@/api/model'
import { useBalance } from '@/composables/useBalance'
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from 'radix-vue'
import { ArrowUp, ChevronDown, Hash, Plus, RectangleVertical } from 'lucide-vue-next'

const props = defineProps<{
  messages: Message[]
  pending?: boolean
  class?: string
}>()

const emit = defineEmits<{
  send: [payload: { messages: Message[]; textModel: ModelInfo; toolList: ToolInfo[] }]
  cancel: []
}>()

const { t } = useI18n()
const configs = useConfigsStore()
const auth = useAuthStore()
const { authStatus } = storeToRefs(auth)
const { balance } = useBalance()

const taRef = ref<HTMLTextAreaElement | null>(null)
const fileRef = ref<HTMLInputElement | null>(null)
const prompt = ref('')
const images = ref<{ file_id: string; width: number; height: number }[]>([])

const aspectRatios = ['auto', '1:1', '4:3', '3:4', '16:9', '9:16'] as const
const selectedAspectRatio = ref<string>('auto')
const quantity = ref(1)
const showQuantitySlider = ref(false)
const quantitySliderRef = ref<HTMLElement | null>(null)
const MAX_QUANTITY = 30

onClickOutside(quantitySliderRef, () => {
  showQuantitySlider.value = false
})

const textModels = computed(() => configs.textModels)
const textModel = computed(() => configs.textModel)
const selectedTools = computed(() => configs.selectedTools)
watch(
  textModels,
  (list) => {
    if (list.length && !textModel.value) {
      configs.setTextModel(list.find((m) => m.type === 'text') ?? list[0])
    }
  },
  { immediate: true }
)

function focusTa() {
  taRef.value?.focus()
}

function handleCanvasAddImagesToChat(data: TCanvasAddImagesToChatEvent) {
  for (const image of data) {
    if (image.base64) {
      const file = dataURLToFile(image.base64, image.fileId)
      void uploadImage(file)
        .then((out) => {
          images.value.push({
            file_id: out.file_id,
            width: out.width,
            height: out.height,
          })
        })
        .catch((err: unknown) => toast.error(String(err)))
    } else {
      images.value.push({
        file_id: image.fileId,
        width: image.width,
        height: image.height,
      })
    }
  }
  taRef.value?.focus()
}

async function handleMaterialAddImagesToChat(data: TMaterialAddImagesToChatEvent) {
  for (const item of data) {
    try {
      const fileUrl = `/api/serve_file?file_path=${encodeURIComponent(item.filePath)}`
      const response = await fetch(fileUrl)
      const blob = await response.blob()
      const file = new File([blob], item.fileName, {
        type: blob.type || 'application/octet-stream',
      })
      const out = await uploadImage(file)
      images.value.push({
        file_id: out.file_id,
        width: out.width,
        height: out.height,
      })
    } catch (err: unknown) {
      toast.error(String(err))
    }
  }
  taRef.value?.focus()
}

onMounted(() => {
  eventBus.on('Canvas::AddImagesToChat', handleCanvasAddImagesToChat)
  eventBus.on('Material::AddImagesToChat', handleMaterialAddImagesToChat)
})

onUnmounted(() => {
  eventBus.off('Canvas::AddImagesToChat', handleCanvasAddImagesToChat)
  eventBus.off('Material::AddImagesToChat', handleMaterialAddImagesToChat)
})

async function onPick(e: Event) {
  const input = e.target as HTMLInputElement
  const files = input.files
  if (!files?.length) return
  for (const file of Array.from(files)) {
    try {
      const data = await uploadImage(file)
      images.value.push({
        file_id: data.file_id,
        width: data.width,
        height: data.height,
      })
    } catch (err) {
      toast.error(String(err))
    }
  }
  input.value = ''
}

const canSend = computed(() => {
  if (!textModel.value || !prompt.value.trim() || props.pending) return false
  return true
})

async function sendPrompt() {
  if (props.pending) return

  if (!textModel.value) {
    toast.error(t('chat.textarea.selectModel'))
    if (!authStatus.value.is_logged_in) {
      configs.setShowLoginDialog(true)
    }
    return
  }

  const trimmed = prompt.value.trim()
  if (!trimmed) {
    toast.error(t('chat.textarea.enterPrompt'))
    return
  }

  if (!selectedTools.value?.length) {
    toast.warning(t('chat.textarea.selectTool'))
  }

  const isUsingJaaz =
    textModel.value.provider === 'jaaz' ||
    selectedTools.value.some((x) => x.provider === 'jaaz')
  if (
    authStatus.value.is_logged_in &&
    isUsingJaaz &&
    parseFloat(balance.value) <= 0
  ) {
    toast.error(t('chat.insufficientBalance'))
    return
  }

  let textStr = trimmed

  let additionalInfo = ''
  if (selectedAspectRatio.value !== 'auto') {
    additionalInfo += `<aspect_ratio>${selectedAspectRatio.value}</aspect_ratio>\n`
  }
  if (quantity.value !== 1) {
    additionalInfo += `<quantity>${quantity.value}</quantity>\n`
  }
  if (additionalInfo) {
    textStr = `${textStr}\n\n${additionalInfo}`
  }

  if (images.value.length > 0) {
    textStr += `\n\n<input_images count="${images.value.length}">`
    images.value.forEach((image, index) => {
      textStr += `\n<image index="${index + 1}" file_id="${image.file_id}" width="${image.width}" height="${image.height}" />`
    })
    textStr += `\n</input_images>`
  }

  const base64Images = await Promise.all(
    images.value.map(async (image) => {
      const response = await fetch(`/api/file/${image.file_id}`)
      const blob = await response.blob()
      return await new Promise<string>((resolve) => {
        const reader = new FileReader()
        reader.onloadend = () => resolve(reader.result as string)
        reader.readAsDataURL(blob)
      })
    })
  )

  const final_content: MessageContent[] = [
    { type: 'text', text: textStr },
    ...images.value.map((image, index) => ({
      type: 'image_url' as const,
      image_url: { url: base64Images[index] },
    })),
  ]

  const newMessages = props.messages.concat([
    {
      role: 'user',
      content: final_content,
    },
  ])

  prompt.value = ''
  images.value = []
  showQuantitySlider.value = false

  emit('send', {
    messages: newMessages,
    textModel: textModel.value,
    toolList: selectedTools.value?.length ? selectedTools.value : [],
  })
}
</script>
